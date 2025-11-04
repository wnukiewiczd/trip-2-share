from .serializers import ReceiptSerializer, ReceiptImageSerializer
from .utils.ocr.ocr import fetchReceiptDataFromImage
from PIL import Image
import numpy as np


def extractOcrDetailsFromImage(request_data):
    img_serializer = ReceiptImageSerializer(data=request_data)
    img_serializer.is_valid(raise_exception=True)
    receipt_image = img_serializer.validated_data['receipt_image']

    pil_img = Image.open(receipt_image).convert('RGB')
    rgb_img = np.array(pil_img)
    bgr_img = rgb_img[:, :, ::-1]

    receipt_data = fetchReceiptDataFromImage(
        img=bgr_img,
        max_dim=1400,
        scale_for_ocr=1.7,
        langs=['pl', 'en'],
        recog_network='latin_g2'
    )
    return receipt_data


def mergeOcrData(payload, ocr_data):
    out = dict(payload)
    out["details"] = ocr_data.get("details", [])
    out["date"] = ocr_data.get("date")
    out["total"] = ocr_data.get("total")
    return out