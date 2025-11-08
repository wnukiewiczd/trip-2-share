from rest_framework.response import Response
from rest_framework import status

from google import genai
from google.genai.types import Part
from google.genai.types import GenerateContentConfig as ConfigClass
from .config import PROMPT_FOR_RECEIPT_DATA_EXTRACTION
import json

def getReceiptDataUsingGemini(request):
    image = request.data.get('receipt_image')
    
    # WAŻNE: Klucz API trzeba pózniej ukryć.
    client = genai.Client(api_key="AIzaSyC56-uGCdeZmNO2r32HjsEYizcUO2E91Ko")


    image_bytes = image.read()
    mime_type = getattr(image, "content_type", None) or "image/jpeg"
    image_part = Part.from_bytes(data=image_bytes, mime_type=mime_type)

    cfg = ConfigClass(response_mime_type="application/json")

    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=[PROMPT_FOR_RECEIPT_DATA_EXTRACTION, image_part],
            config=cfg,
        )
    except TypeError as te:
        raise

    ai_text = getattr(response, "text", None)
    try:
        parsed = json.loads(ai_text)
    except json.JSONDecodeError:
        parsed = {}
    return parsed
