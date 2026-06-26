import os
from django.core.asgi import get_asgi_application
from channels.routing import ProtocolTypeRouter, URLRouter
from chatings.middleware import JWTAuthMiddleware # <--- Import karein
import chatings.routing

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')

application = ProtocolTypeRouter({
    "http": get_asgi_application(),
    "websocket": JWTAuthMiddleware( # AuthMiddlewareStack ki jagah hamara custom middleware
        URLRouter(
            chatings.routing.websocket_urlpatterns
        )
    ),
})