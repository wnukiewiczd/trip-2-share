import re
from .constants import NIP_WORD_PATTERN, RECEIPT_TOTAL_KEYWORDS


def normalizePlAscii(s):
    repl = str.maketrans({
        "Ą": "A", "Ć": "C", "Ę": "E", "Ł": "L", "Ń": "N", "Ó": "O", "Ś": "S", "Ź": "Z", "Ż": "Z",
        "ą": "a", "ć": "c", "ę": "e", "ł": "l", "ń": "n", "ó": "o", "ś": "s", "ź": "z", "ż": "z",
    })
    s = s.translate(repl)
    s = s.replace("PLM", "PLN").replace("PIN", "PLN").replace("PLW", "PLN")
    s = re.sub(r"\bSUHA\b", "SUMA", s, flags=re.IGNORECASE)  # H↔M
    s = re.sub(r"\bSUWA\b", "SUMA", s, flags=re.IGNORECASE)
    return s

def hasTotalKeyword(s):
    u = normalizePlAscii(s.upper())

    for k in RECEIPT_TOTAL_KEYWORDS:
        if u.find(k) != -1:
            return True
    return False

def hasNipLine(s):
    t = normalizePlAscii(s).lower()
    if not re.search(NIP_WORD_PATTERN, t):
        return False
    digits = re.findall(r"\d", t)
    return len(digits) >= 6

def extractDecimals(line):
    norm = re.sub(r"[oO]", "0", line)
    pattern = re.compile(r"(\d{1,7})\s*[., ]\s*(\d{2})")
    decimals = []
    for m in pattern.finditer(norm):
        decimals.append(float(f"{m.group(1)}.{m.group(2)}"))
    return decimals

def precleanDatetime(s):
    t = s.replace("O", "0").replace("o", "0")

    t = re.sub(r"([\-\/\.])\s*\/\s*0\s*([\-\/\.])", r"\1-10-\2", t)

    t = re.sub(r"([\-\/\.])\s*[Il|]\s*0\s*([\-\/\.])", r"\1-10-\2", t)

    t = re.sub(r"[\/\.]", "-", t)
    return t

