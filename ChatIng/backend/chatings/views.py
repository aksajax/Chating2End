from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView # <--- Ye missing tha
from rest_framework.permissions import AllowAny
from django.contrib.auth import get_user_model

# Models aur Serializers ko import karein
from .models import ChatRequest, Message # <--- ChatRequest import karna zaroori hai
from .serializers import (
    RegisterSerializer, 
    UserSerializer, 
    UserSearchSerializer, 
    ChatRequestSerializer,
    MessageSerializer
)

User = get_user_model()

# --- 1. Registration Logic ---
class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [AllowAny]
    serializer_class = RegisterSerializer

# --- 2. User Search Logic (Email se) ---
class UserSearchView(generics.ListAPIView):
    serializer_class = UserSearchSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        email = self.request.query_params.get('email', None)
        if email:
            # Apne aap ko search results se bahar rakhna aur email match karna
            return User.objects.filter(email__icontains=email).exclude(id=self.request.user.id)
        return User.objects.none()

# --- 3. Chat Request Bhejna aur Receive hui requests dekhna ---
class ChatRequestView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    # Pending requests dekhne ke liye (Receiver ke liye)
    def get(self, request):
        requests = ChatRequest.objects.filter(receiver=request.user, status='pending')
        serializer = ChatRequestSerializer(requests, many=True)
        return Response(serializer.data)

    # Nayi request bhejne ke liye (Sender ke liye)
    def post(self, request):
        receiver_id = request.data.get('receiver_id')
        if not receiver_id:
            return Response({"error": "receiver_id is required"}, status=status.HTTP_400_BAD_REQUEST)
            
        try:
            receiver = User.objects.get(id=receiver_id)
            
            # Check karein ki kahin user khud ko hi request toh nahi bhej raha
            if receiver == request.user:
                return Response({"error": "You cannot send a request to yourself"}, status=status.HTTP_400_BAD_REQUEST)

            chat_req, created = ChatRequest.objects.get_or_create(
                sender=request.user, 
                receiver=receiver
            )
            
            if not created:
                return Response({"message": f"Request already exists with status: {chat_req.status}"}, status=status.HTTP_400_BAD_REQUEST)
            
            return Response({"message": "Request sent successfully"}, status=status.HTTP_201_CREATED)
            
        except User.DoesNotExist:
            return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)

# --- 4. Request Accept ya Reject karne ke liye ---
# class ProcessRequestView(APIView):
#     permission_classes = [permissions.IsAuthenticated]

#     def post(self, request, request_id):
#         action = request.data.get('action') # Expected: 'accepted' or 'rejected'
#         try:
#             # Ensure karein ki request receiver hi process kar raha hai
#             chat_req = ChatRequest.objects.get(id=request_id, receiver=request.user)
            
#             if action in ['accepted', 'rejected']:
#                 chat_req.status = action
#                 chat_req.save()
#                 return Response({"message": f"Chat request {action} successfully."})
            
#             return Response({"error": "Invalid action. Use 'accepted' or 'rejected'."}, status=status.HTTP_400_BAD_REQUEST)
            
#         except ChatRequest.DoesNotExist:
#             return Response({"error": "Request not found or unauthorized"}, status=status.HTTP_404_NOT_FOUND)
        

# chatings/views.py mein add karein
class AcceptedFriendsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        # Un requests ko dhoondho jo accept ho chuki hain (aap sender ho ya receiver)
        from django.db.models import Q
        friends_req = ChatRequest.objects.filter(
            (Q(sender=request.user) | Q(receiver=request.user)),
            status='accepted'
        )
        
        friends_list = []
        for req in friends_req:
            if req.sender == request.user:
                friends_list.append(req.receiver)
            else:
                friends_list.append(req.sender)
        
        serializer = UserSearchSerializer(friends_list, many=True)
        return Response(serializer.data)

class MessageHistoryView(generics.ListAPIView):
    serializer_class = MessageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        receiver_id = self.kwargs['receiver_id']
        # Aap aur aapke friend ke beech ke saare messages
        return Message.objects.filter(
            (Q(sender=self.request.user, receiver_id=receiver_id)) |
            (Q(sender_id=receiver_id, receiver=self.request.user))
        ).order_by('timestamp') # Purane messages upar, naye niche
    

# chatings/views.py mein ye views update/add karein

class ChatRequestListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        # Sirf wo requests jo is user ko mili hain aur pending hain
        pending_requests = ChatRequest.objects.filter(receiver=request.user, status='pending')
        serializer = ChatRequestSerializer(pending_requests, many=True)
        return Response(serializer.data)

class ProcessRequestView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        action = request.data.get('action') # 'accepted' or 'rejected'
        try:
            chat_req = ChatRequest.objects.get(id=pk, receiver=request.user)
            if action in ['accepted', 'rejected']:
                chat_req.status = action
                chat_req.save()
                return Response({"status": "success"})
        except ChatRequest.DoesNotExist:
            return Response({"error": "Not found"}, status=404)