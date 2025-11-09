from rest_framework.renderers import JSONRenderer
from rest_framework import status as http_status


class CustomJSONRenderer(JSONRenderer):
    
    def render(self, data, accepted_media_type=None, renderer_context=None):
        response = renderer_context.get('response') if renderer_context else None
        
        if response is None:
            return super().render(data, accepted_media_type, renderer_context)
        
        status_code = response.status_code
        
        if isinstance(data, dict) and 'status' in data and 'data' in data and 'message' in data:
            return super().render(data, accepted_media_type, renderer_context)
        
        if status_code == 400 and isinstance(data, dict):
            message = "Validation Error"
            wrapped_response = {
                "status": status_code,
                "message": message,
                "data": data
            }
            return super().render(wrapped_response, accepted_media_type, renderer_context)
        
        if isinstance(data, dict) and 'detail' in data:
            message = str(data.get('detail'))
            wrapped_response = {
                "status": status_code,
                "message": message,
                "data": None
            }
            return super().render(wrapped_response, accepted_media_type, renderer_context)
        
        if 200 <= status_code < 300:
            message = "Success"
        elif status_code == 401:
            message = "Unauthorized"
        elif status_code == 403:
            message = "Forbidden"
        elif status_code == 404:
            message = "Not Found"
        elif 500 <= status_code < 600:
            message = "Server Error"
        else:
            message = "Request failed"
        
        wrapped_response = {
            "status": status_code,
            "message": message,
            "data": data
        }
        print(f"Status: {status_code}, Data type: {type(data)}, Data: {data}")
        return super().render(wrapped_response, accepted_media_type, renderer_context)
