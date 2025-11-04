import re
from statistics import median
from .receipt_data_manipulation import normalizePlAscii, hasNipLine, precleanDatetime, extractDecimals, hasTotalKeyword
from .constants import (
    RECEIPT_DATE_PATTERNS, 
    RECEIPT_TIME_PATTERNS, 
    RECEIPT_IGNORE_PATTERNS, 
    TAIL_NOISE_PATTERNS, 
    RECEIPT_SEPARATOR_KEYWORDS, 
    RECEIPT_SEPARATOR_IGNORE_KEYWORDS,
    PARAGON_WORD_PATTERN,
    FISKALNY_WORD_PATTERN
)


def formatLines(lines, min_spaces=1, max_spaces=12, char_w_floor=6.0):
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


def groupWordsIntoLines(result, y_merge_factor=100, cleaner=None):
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

    tokens.sort(key=lambda t: t["_y_top"])

    heights = [t["h"] for t in tokens if t["h"] > 0]
    base_h = median(heights) if heights else 1.0
    y_threshold = y_merge_factor * base_h

    lines = []
    current_line = []
    current_ref_y = None

    for t in tokens:
        if not current_line:
            current_line = [t]
            current_ref_y = t["_y_top"]
            lines.append(current_line)
        else:
            if abs(t["_y_top"] - current_ref_y) <= y_threshold:
                current_line.append(t)
            else:
                current_line = [t]
                current_ref_y = t["_y_top"]
                lines.append(current_line)

    for line in lines:
        line.sort(key=lambda tok: tok["x"])
        for tok in line:
            tok.pop("_y_top", None)

    text_like_image = formatLines(
        lines,
        min_spaces=1,
        max_spaces=16,
        char_w_floor=6.0
    )

    return text_like_image


def containsReceiptSeparator(text):
    u = normalizePlAscii(text.upper())

    for k in RECEIPT_SEPARATOR_IGNORE_KEYWORDS:
        kk = normalizePlAscii(k.upper())
        if kk in u:
            return False
    
    for k in RECEIPT_SEPARATOR_KEYWORDS:
        if u.find(k) != -1:
            return True
    return False


def findProductsSection(lines):
    start_idx = None
    PARAGON_FISKALNY_RE = re.compile( rf"{PARAGON_WORD_PATTERN}\W*{FISKALNY_WORD_PATTERN}", re.IGNORECASE)
    for i, line in enumerate(lines):
        if hasNipLine(line):
            start_idx = i
            break
    if start_idx is None:
        for i, line in enumerate(lines):
            normalized = normalizePlAscii(line)
            if PARAGON_FISKALNY_RE.search(normalized):
                start_idx = i
                break
    if start_idx is None:
        start_idx = 0

    end_idx = len(lines)
    for j in range(start_idx + 1, len(lines)):
        if containsReceiptSeparator(lines[j]):
            end_idx = j
            break
    return max(0, start_idx + 1), end_idx


def getDateAndTime(lines):
    best_d = best_t = src = None

    for raw in lines:
        line = precleanDatetime(raw)

        if best_d is None:
            for dp in RECEIPT_DATE_PATTERNS:
                m = re.search(dp, line)
                if m:
                    s = re.sub(r"\s*[-/\.]\s*", "-", m.group(0))
                    best_d = re.sub(r"-{2,}", "-", s)  
                    src = raw
                    break

    for line in lines:
        if best_d is None:
            for dp in RECEIPT_DATE_PATTERNS:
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
            for tp in RECEIPT_TIME_PATTERNS:
                m2 = re.search(tp, line)
                if m2:
                    best_t = m2.group(0).replace(";", ":").replace("'", ":").replace(".", ":")
                    src = src or line
                    break
        if best_d or best_t:
            continue
    return best_d, best_t, src


def getTotalAmount(lines):
    for line in reversed(lines):
        if hasTotalKeyword(line):
            nums = extractDecimals(line)
            if nums:
                return max(nums), line
    for i in range(len(lines)-2, -1, -1):
        if hasTotalKeyword(lines[i]):
            next_line = lines[i+1] if i+1 < len(lines) else ""
            nums = extractDecimals(next_line)
            if nums:
                return max(nums), next_line
    return None, None



def getProductsAndPrices(lines, debug=False):
    products = []

    s_idx, e_idx = findProductsSection(lines)
    filtered_lines = lines[s_idx:e_idx]

    ignore_re = re.compile("|".join(RECEIPT_IGNORE_PATTERNS), re.IGNORECASE)

    suf = r"[A-Za-z068BC]"

    pat_price = re.compile(r"(\d{1,5})[\s,\.]+(\d{2})\s*%s\b" % suf)              # 12,34C / 12 34C
    pat_price_space_with_suffix = re.compile(r"(\d{1,5})\s+(\d{2})\s*%s\b" % suf) # 12 34C
    pat_price_nosuffix_end = re.compile(r"(\d{1,5})\s*[.,]\s*(\d{2})\s*$")        # 11,37$
    pat_price_space_tail = re.compile(r"(\d{1,5})\s+(\d{2})(?!\s*[\d,\.])\s*$")   # 11 37$
    pat_price_fused_end = re.compile(r"(\d{1,5})(\d{2})\s*(?:%s)?\s*$" % suf)     # 5940a / 2994A / 079a
    
    tail_noise_re = re.compile("|".join(TAIL_NOISE_PATTERNS))

    for raw_line in filtered_lines:
        line = raw_line.strip()
        if not line:
            continue

        ascii_lower = normalizePlAscii(line).lower()
        if ignore_re.search(ascii_lower):
            if debug:
                print(f"[INFO IGNORE] {line}")
            continue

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

        name_raw = price_line[:m.start()].strip(" \t-:|/")
        name_raw = re.sub(r"^[0-9\W_]{1,12}", "", name_raw)
        name_raw = tail_noise_re.sub("", name_raw).strip(" \t-:|/")

        name = re.sub(r"\b(paragon|fiskalny)\b", "", name_raw, flags=re.IGNORECASE)
        name = re.sub(r"\s{2,}", " ", name).strip(" \t-:|/")

        if not name:
            continue

        products.append({"nazwa": name, "suma": price})

    return products



