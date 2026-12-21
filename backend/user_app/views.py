# from django.shortcuts import render

# # Create your views here.
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import UserProfile
from .serializers import UserProfileSerializer, UserSerializer


class RegisterView(APIView):
    # overrides global IsAuthenticated setting so brand new users can sign up
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get('username')
        email = request.data.get('email', '')
        password = request.data.get('password')

        if not username or not password:
            return Response(
                {'error': 'Username and password are required'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if User.objects.filter(username=username).exists():
            return Response(
                {'error': 'That username is already taken'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # create_user hashes the password automatically (never store plain text)
        user = User.objects.create_user(username=username, email=email, password=password)
        # Every new user gets an empty profile row right away so /profile/ never 404s
        UserProfile.objects.create(user=user)
        # Generates a token so the user is logged in immediately after signing up
        token, _ = Token.objects.get_or_create(user=user)

        return Response(
            {'token': token.key, 'user': UserSerializer(user).data},
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    # Anyone trying to log in obviously doesn't have a token yet
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')

        # Checks the plain-text password against the hashed password in Postgres
        user = authenticate(username=username, password=password)
        if not user:
            return Response(
                {'error': 'Invalid username or password'},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        token, _ = Token.objects.get_or_create(user=user)
        return Response(
            {'token': token.key, 'user': UserSerializer(user).data},
            status=status.HTTP_200_OK,
        )


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        # Deleting the token forces the client to log in again to get a new one
        request.user.auth_token.delete()
        return Response({'message': 'Logged out'}, status=status.HTTP_200_OK)


class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # get_or_create is a safety net in case an admin/superuser account doesn't have a profile yet
        profile, _ = UserProfile.objects.get_or_create(user=request.user)
        return Response(UserSerializer(request.user).data, status=status.HTTP_200_OK)

    def put(self, request):
        user = request.user
        profile, _ = UserProfile.objects.get_or_create(user=user)

        # to handle the built-in User account fields like username, email, password so users can update their own login credentials from My Profile without a separate endpoint
        new_username = request.data.get('username')
        if new_username is not None:
            new_username = new_username.strip()
            if not new_username:
                return Response(
                    {'error': 'Username cannot be empty'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            # so it only checks uniqueness if they actually changed it, otherwise saving unchanged fields 400s
            if new_username != user.username and User.objects.filter(username=new_username).exists():
                return Response(
                    {'error': 'That username is already taken'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            user.username = new_username

        new_email = request.data.get('email')
        if new_email is not None:
            new_email = new_email.strip()
            if new_email and new_email != user.email and User.objects.filter(email=new_email).exists():
                return Response(
                    {'error': 'That email is already in use'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            user.email = new_email

        new_password = request.data.get('password')
        if new_password:
            if len(new_password) < 8:
                return Response(
                    {'error': 'Password must be at least 8 characters'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            # set_password hashes it properly allegedly so leaving the DRF Token intact keeps the user logged in
            user.set_password(new_password)

        user.save()

        # partial=True lets the user update just one field (e.g. grinder) without resending everything
        serializer = UserProfileSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(UserSerializer(user).data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)