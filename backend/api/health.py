from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_exempt
import logging

logger = logging.getLogger(__name__)


@csrf_exempt
@require_http_methods(["GET"])
def health_check(request):
    """
    Simple health check endpoint for monitoring and load balancers.
    Returns 200 OK if the service is running.
    """
    return JsonResponse({
        "status": "healthy",
        "service": "trip2share-backend"
    }, status=200)
