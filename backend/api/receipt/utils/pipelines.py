import json
import easyocr
from .image import (
    resize_max,
    prepare_for_ocr,
    upscale,
    unsharp
)
from .ocr import (
    group_words_into_lines, 
    format_ocr_lines,
    extract_clean_products,
    find_total_amount,
    find_date_and_time
)


def process_and_ocr(
    img,
    max_dim: int = 1400,
    scale_for_ocr: float = 1.7,
    langs=None,
    recog_network: str = 'latin_g2'
):
    if langs is None:
        langs = ['pl', 'en']

    img = resize_max(img, max_dim=max_dim)

    gray_enh, _ = prepare_for_ocr(img)
    gray_big = upscale(gray_enh, scale_for_ocr)
    gray_big_sharp = unsharp(gray_big, strength=0.4, sigma=0.8)


    reader = easyocr.Reader(langs, recog_network=recog_network)
    result = reader.readtext(gray_big_sharp, detail=1, paragraph=False)

    if not result:
        output = {
            "details": [],
            "date": None,
            "total": None
        }
        return output

    lines = group_words_into_lines(result, y_merge_factor=0.65)
    text_like_image = format_ocr_lines(
        lines,
        min_spaces=1,
        max_spaces=16,
        char_w_floor=6.0
    )

    split_lines = text_like_image.splitlines()

    products = extract_clean_products(split_lines, debug=False) or []

    total, total_line = find_total_amount(split_lines)

    date_str, time_str, date_src = find_date_and_time(split_lines)
    if date_str and time_str:
        date_out = f"{date_str} {time_str}"
    else:
        date_out = date_str or time_str or None

    output = {
        "details": products,
        "date": date_out, 
        "total": total       
    }

    return output