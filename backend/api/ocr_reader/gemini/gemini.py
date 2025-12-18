from rest_framework.response import Response
from rest_framework import status

from google import genai
from google.genai import types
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

    cfg = ConfigClass(response_mime_type="application/json", automatic_function_calling=types.AutomaticFunctionCallingConfig(disable=True))

    models = ["gemini-2.5-flash", "gemini-2.0-flash"]
    
    for model in models:
        try:
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=[PROMPT_FOR_RECEIPT_DATA_EXTRACTION, image_part],
                config=cfg,
            )

            ai_text = response.text
            parsed = json.loads(ai_text)
            return parsed
        except Exception as e:
            error_message = str(e)
            
            if "503" in error_message or "overloaded" in error_message.lower():
                print(f"Model {model} niedostępny (503), próbuję fallback...")
                continue 
            elif "429" in error_message:
                print(f"Model {model} przekroczył limit (429), próbuję fallback...")
                continue
            else:
                raise
    
    raise Exception("Wszystkie modele Gemini są niedostępne")
