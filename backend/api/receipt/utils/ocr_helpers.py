import re


def _normalize_pl_ascii(s):
    repl = str.maketrans({
        "Ą": "A", "Ć": "C", "Ę": "E", "Ł": "L", "Ń": "N", "Ó": "O", "Ś": "S", "Ź": "Z", "Ż": "Z",
        "ą": "a", "ć": "c", "ę": "e", "ł": "l", "ń": "n", "ó": "o", "ś": "s", "ź": "z", "ż": "z",
    })
    s = s.translate(repl)
    s = s.replace("PLM", "PLN").replace("PIN", "PLN").replace("PLW", "PLN")
    s = re.sub(r"\bSUHA\b", "SUMA", s, flags=re.IGNORECASE)  # H↔M
    s = re.sub(r"\bSUWA\b", "SUMA", s, flags=re.IGNORECASE)
    return s

def _has_total_keyword(s):
    u = _normalize_pl_ascii(s.upper())
    keywords = [
        "SUMA PLN", "SUMA RAZEM", "SUMA", "RAZEM",
        "DO ZAPLATY", "DO ZAPLATA",
        "WARTOSC PARAGONU", "WARTOSC", "ZAPLACONO", "ZAPLATONO"
    ]
    for k in keywords:
        if u.find(k) != -1:
            return True
    return False

def _has_nip_line(s):
    t = _normalize_pl_ascii(s).lower()
    if not re.search(r"\b[nm]\s*[i1l\|/]\s*p\b", t):
        return False
    digits = re.findall(r"\d", t)
    return len(digits) >= 6

def _extract_decimals(line):
    norm = re.sub(r"[oO]", "0", line)
    pattern = re.compile(r"(\d{1,7})\s*[., ]\s*(\d{2})")
    vals = []
    for m in pattern.finditer(norm):
        vals.append(float(f"{m.group(1)}.{m.group(2)}"))
    return vals

def _preclean_datetime(s):
    t = s.replace("O", "0").replace("o", "0")

    t = re.sub(r"([\-\/\.])\s*\/\s*0\s*([\-\/\.])", r"\1-10-\2", t)

    t = re.sub(r"([\-\/\.])\s*[Il|]\s*0\s*([\-\/\.])", r"\1-10-\2", t)

    t = re.sub(r"[\/\.]", "-", t)
    return t

