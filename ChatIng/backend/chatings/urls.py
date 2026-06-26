from django.urls import path
from .views import AcceptedFriendsView, MessageHistoryView, ProcessRequestView, RegisterView,ChatRequestListView
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='auth_register'),
    path('login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('accepted-friends/', AcceptedFriendsView.as_view(), name='accepted_friends'),
    path('messages/<int:receiver_id>/', MessageHistoryView.as_view(), name='message_history'),
    path('requests/list/', ChatRequestListView.as_view()),
path('requests/<int:pk>/process/', ProcessRequestView.as_view()),
]