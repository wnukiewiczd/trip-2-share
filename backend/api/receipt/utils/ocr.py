import re
from statistics import median
from .ocr_helpers import _normalize_pl_ascii, _has_nip_line, _preclean_datetime, _extract_decimals, _has_total_keyword


def group_words_into_lines(result, y_merge_factor=100, cleaner=None):
    if cleaner is None:
        cleaner = lambda s: s

    tokens = []
    for item in result:
        if len(item) < 2:
            continue
        bbox, text = item[0], item[1]
        conf = item[2] if len(item) >= 3 else None

        xs = [p[0] for p in bbox]
        ys = [p[1] for p in bbox]
        x_min, x_max = min(xs), max(xs)
        y_min, y_max = min(ys), max(ys)

        width  = x_max - x_min
        height = y_max - y_min
        y_center = (y_min + y_max) / 2.0

        tokens.append({
            "bbox": bbox,
            "text": text,
            "conf": conf,
            "x": x_min,
            "y": y_center,
            "w": width,
            "h": height,
            "_y_top": y_min
        })

    if not tokens:
        return []

    # Sortuj od góry do dołu po górnej krawędzi
    tokens.sort(key=lambda t: t["_y_top"])

    # Ustal prosty próg łączenia wierszy: mediana wysokości * współczynnik
    heights = [t["h"] for t in tokens if t["h"] > 0]
    base_h = median(heights) if heights else 1.0
    y_threshold = y_merge_factor * base_h

    lines = []
    current_line = []
    current_ref_y = None  # y_top pierwszego słowa w bieżącej linii

    for t in tokens:
        if not current_line:
            # Zaczynamy nową linię
            current_line = [t]
            current_ref_y = t["_y_top"]
            lines.append(current_line)
        else:
            # Jeśli słowo jest blisko w pionie względem pierwszego słowa w linii -> ta sama linia
            if abs(t["_y_top"] - current_ref_y) <= y_threshold:
                current_line.append(t)
            else:
                # Nowa linia
                current_line = [t]
                current_ref_y = t["_y_top"]
                lines.append(current_line)

    # Posprzątaj: posortuj słowa w każdej linii po x (od lewej do prawej)
    for line in lines:
        line.sort(key=lambda tok: tok["x"])
        # usuń pole pomocnicze przed zwrotem
        for tok in line:
            tok.pop("_y_top", None)

    # Linie już są w kolejności od góry do dołu dzięki iteracji po _y_top
    return lines


def format_ocr_lines(lines, min_spaces=1, max_spaces=12, char_w_floor=6.0):
    rebuilt_lines = []
    for line in lines:
        if not line:
            continue
        total_w = 0.0
        total_chars = 0
        for t in line:
            txt = t["text"]
            if not txt:
                continue
            total_w += max(0.0, t["w"])
            total_chars += max(1, len(txt))
        avg_char_w = total_w / total_chars if total_chars > 0 else char_w_floor
        avg_char_w = max(avg_char_w, char_w_floor)
        parts = []
        for i, t in enumerate(line):
            txt = t["text"]
            if i == 0:
                parts.append(txt)
            else:
                prev = line[i - 1]
                prev_right = prev["x"] + prev["w"]
                gap_px = max(0.0, t["x"] - prev_right)
                n_spaces = int(round(gap_px / avg_char_w))
                n_spaces = max(min_spaces, min(max_spaces, n_spaces))
                parts.append(" " * n_spaces + txt)
        rebuilt_lines.append("".join(parts))
    return "\n".join(rebuilt_lines)


# ============ Granice: NIP -> "suma za wszystko"  ============

def _has_total_barrier(s):
    u = _normalize_pl_ascii(s.upper())
    if "SUMA PTU" in u:
        return False
    barrier_keywords = [
        "SUMA PLN",
        "SUMA RAZEM",
        "RAZEM DO ZAPLATY",
        "DO ZAPLATY",
        "DO ZAPLATA",
        "ZAPLACONO",
        "ZAPLATONO",
        "WARTOSC PARAGONU",
        "ROZLICZENIE",  
        "PLATNOSC",
        "PLATNOSCI",
        "PLATNOSC",
        "WPLACONO",
        "WPLACONO RAZEM",
        "KARTA",
        "GOTOWKA",
    ]
    for k in barrier_keywords:
        if u.find(k) != -1:
            return True
    return False

PARAGON_WORD   = r"p\s*[a4]\s*r\s*[a4]\s*g\s*[o0]\s*n"
FISKALNY_WORD  = r"[fe]\s*[i1|l]\s*[s5]\s*k\s*[a4]\s*[l1|]\s*n\s*y"

PARAGON_FISKALNY_RE = re.compile(
    rf"{PARAGON_WORD}\W*{FISKALNY_WORD}",
    re.IGNORECASE
)
def find_products_window(lines): # zwraca (start_idx, end_idx) dla ekstrakcji produktów
    start_idx = None
    for i, line in enumerate(lines):
        if _has_nip_line(line):
            start_idx = i
            break
    if start_idx is None:
        for i, line in enumerate(lines):
            normalized = _normalize_pl_ascii(line)
            if PARAGON_FISKALNY_RE.search(normalized):
                start_idx = i
                break
    if start_idx is None:
        start_idx = 0

    end_idx = len(lines)
    for j in range(start_idx + 1, len(lines)):
        if _has_total_barrier(lines[j]):
            end_idx = j
            break
    return max(0, start_idx + 1), end_idx

def find_date_and_time(lines):
    date_patterns = [
        r"\b\d{4}[-/\.]\d{2}[-/\.]\d{2}\b",
        r"\b\d{2}[-/\.]\d{2}[-/\.]\d{4}\b",
        r"\b(\d{4})\D{1,3}(\d{2})\D{1,3}(\d{2})\b",
        r"\b(\d{2})\D{1,3}(\d{2})\D{1,3}(\d{4})\b",
    ]
    time_patterns = [
        r"\b\d{1,2}[:;'\.]\d{2}(?:[:;'\.]\d{2})?\b"
    ]

    best_d = best_t = src = None

    for raw in lines:
        line = _preclean_datetime(raw)

        # data
        if best_d is None:
            for dp in date_patterns:
                m = re.search(dp, line)
                if m:
                    s = re.sub(r"\s*[-/\.]\s*", "-", m.group(0))
                    best_d = re.sub(r"-{2,}", "-", s)  
                    src = raw
                    break

    for line in lines:
        if best_d is None:
            for dp in date_patterns:
                m = re.search(dp, line)
                if m:
                    if m.lastindex == 3:
                        g1, g2, g3 = m.group(1), m.group(2), m.group(3)
                        if len(g1) == 4:
                            best_d = f"{g1}-{g2}-{g3}"
                        else:
                            best_d = f"{g3}-{g2}-{g1}"
                    else:
                        s = re.sub(r"\s*[-/\.]\s*", "-", m.group(0))
                        best_d = re.sub(r"-{2,}", "-", s)
                    src = line
                    break
        if best_t is None:
            for tp in time_patterns:
                m2 = re.search(tp, line)
                if m2:
                    best_t = m2.group(0).replace(";", ":").replace("'", ":").replace(".", ":")
                    src = src or line
                    break
        if best_d or best_t:
            continue
    return best_d, best_t, src

def find_total_amount(lines):
    for line in reversed(lines):
        if _has_total_keyword(line):
            nums = _extract_decimals(line)
            if nums:
                return max(nums), line
    for i in range(len(lines)-2, -1, -1):
        if _has_total_keyword(lines[i]):
            next_line = lines[i+1] if i+1 < len(lines) else ""
            nums = _extract_decimals(next_line)
            if nums:
                return max(nums), next_line
    return None, None
# ============ Ekstrakcja produktów (tylko nazwa + suma) ============

def extract_clean_products(lines, debug=False):
    products = []

    s_idx, e_idx = find_products_window(lines)
    filtered_lines = lines[s_idx:e_idx]

    ignore_patterns = [
        r"\bparagon\b", r"\bfiskalny\b",
        r"\bsum[ay]\b", r"\brazem\b", r"\bwartosc\b",
        r"\bsprzeda", r"\bopodatkow", r"\bpln\b", r"\bkarta\b", r"\brozliczen",
        r"\bgot[oó]wka\b", r"\bdebit\b", r"\bvisa\b",
        r"\bkwota\b", r"\bwpl[aą]ta", r"\bwplacono",
        r"\bodbiorca\b", r"\bkasjer\b", r"\breszta\b",
        r"\bnr[\. ]", r"\btransakc", r"\bservice\b", r"\bonline\b",
        r"\bwydr", r"\boper", r"\btranz", r"\bautoryzac", r"\backept", r"\bid\b",
        r"\bp[ti]u\b", r"\bsuma\s+p[ti]u\b",      # PTU/PIU
        r"\bopust\w*\b", r"\bpusty\b", r"\blacz\w*\b", r"\brabat\w*\b", r"\bznizk\w*\b",
        r"\bopis\b", r"\b0pis\b",
    ]
    ignore_re = re.compile("|".join(ignore_patterns), re.IGNORECASE)

    suf = r"[A-Za-z068BC]"

    # Wzorce cen
    pat_price = re.compile(r"(\d{1,5})[\s,\.]+(\d{2})\s*%s\b" % suf)              # 12,34C / 12 34C
    pat_price_space_with_suffix = re.compile(r"(\d{1,5})\s+(\d{2})\s*%s\b" % suf) # 12 34C
    pat_price_nosuffix_end = re.compile(r"(\d{1,5})\s*[.,]\s*(\d{2})\s*$")        # 11,37$
    pat_price_space_tail = re.compile(r"(\d{1,5})\s+(\d{2})(?!\s*[\d,\.])\s*$")   # 11 37$
    pat_price_fused_end = re.compile(r"(\d{1,5})(\d{2})\s*(?:%s)?\s*$" % suf)     # 5940a / 2994A / 079a

    # Czyszczenie końcówki nazwy z tokenów typu 'x3,79', '*14 99', '= 149,00', oraz '1*149,00'
    tail_noise_patterns = [
        r"([xXkK\*\u00D7]\s*\d+\s*[.,]\s*\d{2,3})\s*$",         # x3,79 / *14,99
        r"([xXkK\*]\s*\d+\s+\d{2})\s*$",                        # x3 79 / *14 99
        r"(=\s*\d+\s*[.,]\s*\d{2,3})\s*$",                      # = 149,00
        r"(\d+\s*[*xXkK]\s*\d+\s*[.,]\s*\d{2,3})\s*$",          # 1*149,00
        r"=\s*$",                                               # samotny '=' na końcu
    ]
    tail_noise_re = re.compile("|".join(tail_noise_patterns))

    for raw_line in filtered_lines:
        line = raw_line.strip()
        if not line:
            continue

        # Sprawdź linie informacyjne (ASCII-normalizacja, bez o→0)
        ascii_lower = _normalize_pl_ascii(line).lower()
        if ignore_re.search(ascii_lower):
            if debug:
                print(f"[INFO IGNORE] {line}")
            continue

        # Zamiana o/O→0 dopiero do wyszukania cen
        price_line = re.sub(r"[oO]", "0", line)

        matches = []
        for pat in (pat_price,
                    pat_price_space_with_suffix,
                    pat_price_nosuffix_end,
                    pat_price_space_tail,
                    pat_price_fused_end):
            matches.extend(list(pat.finditer(price_line)))
        if not matches:
            continue

        # Prawa (ostatnia) cena = suma pozycji
        m = max(matches, key=lambda x: x.start())
        int_part = m.group(1)
        dec = m.group(2)
        dec = re.sub(r"\D", "", dec)[:2].ljust(2, "0")

        try:
            price = float(f"{int_part}.{dec}")
        except Exception:
            if debug:
                print(f"[BAD PRICE] {price_line}")
            continue

        # Nazwa = wszystko przed sumą, po sprzątaniu
        name_raw = price_line[:m.start()].strip(" \t-:|/")
        name_raw = re.sub(r"^[0-9\W_]{1,12}", "", name_raw)  # początkowe śmieci/numery
        name_raw = tail_noise_re.sub("", name_raw).strip(" \t-:|/")

        # Usuń z nazwy słowa 'paragon' i 'fiskalny' (często wstrzyknięte przez OCR)
        name = re.sub(r"\b(paragon|fiskalny)\b", "", name_raw, flags=re.IGNORECASE)
        name = re.sub(r"\s{2,}", " ", name).strip(" \t-:|/")

        if not name:
            continue

        products.append({"nazwa": name, "suma": price})

    return products



