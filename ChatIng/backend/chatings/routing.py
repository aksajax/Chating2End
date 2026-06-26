from django.urls import re_path
from . import consumers

websocket_urlpatterns = [
    # Hamari chat room ka path: ws/chat/<friend_id>/
    re_path(r'ws/chat/(?P<receiver_id>\w+)/$', consumers.ChatConsumer.as_asgi()),
]