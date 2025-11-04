def mergeOcrData(payload, ocr_data):
    out = dict(payload)
    out["details"] = ocr_data.get("details", [])
    out["date"] = ocr_data.get("date")
    out["total"] = ocr_data.get("total")
    return out