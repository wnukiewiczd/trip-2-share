RECEIPT_SEPARATOR_KEYWORDS = [
        "SUMA PLN", "SUMA RAZEM", "RAZEM DO ZAPLATY", "DO ZAPLATY", "DO ZAPLATA", 
        "ZAPLACONO", "ZAPLATONO", "WARTOSC PARAGONU", "ROZLICZENIE",  "PLATNOSC",
        "PLATNOSCI", "PLATNOSC", "WPLACONO", "WPLACONO RAZEM", "KARTA", "GOTOWKA",
    ]

RECEIPT_TOTAL_KEYWORDS = [
        "SUMA PLN", "SUMA RAZEM", "SUMA", "RAZEM",
        "DO ZAPLATY", "DO ZAPLATA",
        "WARTOSC PARAGONU", "WARTOSC", "ZAPLACONO", "ZAPLATONO"
    ]

RECEIPT_SEPARATOR_IGNORE_KEYWORDS = [
    "SUMA PTU"
]

NIP_WORD_PATTERN = r"\b[nm]\s*[i1l\|/]\s*p\b"

RECEIPT_DATE_PATTERNS = [
    r"\b\d{4}[-/\.]\d{2}[-/\.]\d{2}\b",
    r"\b\d{2}[-/\.]\d{2}[-/\.]\d{4}\b",
    r"\b(\d{4})\D{1,3}(\d{2})\D{1,3}(\d{2})\b",
    r"\b(\d{2})\D{1,3}(\d{2})\D{1,3}(\d{4})\b",
]

RECEIPT_TIME_PATTERNS = [
    r"\b\d{1,2}[:;'\.]\d{2}(?:[:;'\.]\d{2})?\b"
]

RECEIPT_IGNORE_PATTERNS = [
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

TAIL_NOISE_PATTERNS = [
        r"([xXkK\*\u00D7]\s*\d+\s*[.,]\s*\d{2,3})\s*$",         # x3,79 / *14,99
        r"([xXkK\*]\s*\d+\s+\d{2})\s*$",                        # x3 79 / *14 99
        r"(=\s*\d+\s*[.,]\s*\d{2,3})\s*$",                      # = 149,00
        r"(\d+\s*[*xXkK]\s*\d+\s*[.,]\s*\d{2,3})\s*$",          # 1*149,00
        r"=\s*$",                                               # samotny '=' na końcu
    ]

PARAGON_WORD_PATTERN   = r"p\s*[a4]\s*r\s*[a4]\s*g\s*[o0]\s*n"

FISKALNY_WORD_PATTERN  = r"[fe]\s*[i1|l]\s*[s5]\s*k\s*[a4]\s*[l1|]\s*n\s*y"