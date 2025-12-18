# from api.receipts.serializers import ReceiptImageSerializer
# import easyocr
# from .image_preprocessing import prepareForOcr
# from PIL import Image
# import numpy as np


# from .data_postprocessing import (
#     groupWordsIntoLines, 
#     getProductsAndPrices,
#     getTotalAmount,
#     getDateAndTime
# )


# def fetchReceiptDataFromImage(
#     img,
#     max_dim: int = 1400,
#     scale_for_ocr: float = 1.7,
#     langs=None,
#     recog_network: str = 'latin_g2'
# ):
#     if langs is None:
#         langs = ['pl', 'en']

#     gray_big_sharp, _ = prepareForOcr(img, scale_for_ocr, max_dim)

#     reader = easyocr.Reader(langs, recog_network=recog_network)
#     result = reader.readtext(gray_big_sharp, detail=1, paragraph=False)

#     if not result:
#         receiptData = {
#             "details": [],
#             "date": None,
#             "total": None
#         }
#         return receiptData

#     text_like_image = groupWordsIntoLines(result, y_merge_factor=0.65)

#     split_lines = text_like_image.splitlines()

#     products = getProductsAndPrices(split_lines, debug=False) or []

#     total, total_line = getTotalAmount(split_lines)

#     date_str, time_str, date_src = getDateAndTime(split_lines)
#     if date_str and time_str:
#         date_out = f"{date_str} {time_str}"
#     else:
#         date_out = date_str or time_str or None

#     receiptData = {
#         "details": products,
#         "date": date_out, 
#         "total": total       
#     }

#     return receiptData

# def getReceiptDataUsingEasyOCR(request):
#     img_serializer = ReceiptImageSerializer(data=request.data)
#     img_serializer.is_valid(raise_exception=True)
#     receipt_image = img_serializer.validated_data['receipt_image']

#     pil_img = Image.open(receipt_image).convert('RGB')
#     rgb_img = np.array(pil_img)
#     bgr_img = rgb_img[:, :, ::-1]

#     receipt_data = fetchReceiptDataFromImage(
#         img=bgr_img,
#         max_dim=1400,
#         scale_for_ocr=1.7,
#         langs=['pl', 'en'],
#         recog_network='latin_g2'
#     )
#     return receipt_data