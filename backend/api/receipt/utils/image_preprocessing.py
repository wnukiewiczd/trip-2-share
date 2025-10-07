from PIL import Image, ImageOps, ImageFilter
import io

def preprocess_receipt_image(image):
    img = image.convert('L')
    img = img.point(lambda x: 0 if x < 180 else 255, '1')
    img = img.filter(ImageFilter.MedianFilter(size=3))
    return img


# Helpery
def pil_to_bytes(pil_img):
    buffer = io.BytesIO()
    pil_img.save(buffer, format='PNG')
    return buffer.getvalue()