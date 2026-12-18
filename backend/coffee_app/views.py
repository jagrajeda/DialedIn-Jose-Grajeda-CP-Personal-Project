# from django.shortcuts import render
# Create your views here.
from rest_framework import status # for readable HTTP status codes like 200, 201, 204, 400, 404 instead of raw numbers
from rest_framework.permissions import IsAuthenticated # Locks down every view so only a logged-in user with a valid token can hit them
from rest_framework.response import Response # django framewrok's Response converts Python dicts/lists into JSON automatically

# Base class I inherit from so I can write explicit get(), post(), put(), delete() methods
from rest_framework.views import APIView

# My own Coffee model and serializer from this same coffee_app folder
from .models import Coffee
from .serializers import CoffeeSerializer


class CoffeeListCreateView(APIView):
    permission_classes = [IsAuthenticated]  # so only loggedin users can see their coffee bags or add a new one

    def get(self, request):
        # Filters strictly by request.user so I only get my own coffees, newest first
        coffees = Coffee.objects.filter(user=request.user).order_by('-created_at')
        serializer = CoffeeSerializer(coffees, many=True)   # many=True tells dfr I'm serializing a list of objects, not just one
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        # Feeds the incoming JSON from Postman/React into my serializer for validation
        serializer = CoffeeSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user) # attaches the loggedin user automatically since I kept 'user' out of the serializer fields
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        # Sends back exact field errors with a 400 if something required (like roaster or name) is missing
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CoffeeDetailView(APIView):
    # Same auth lock here so nobody can view, edit, or delete someone else's coffee
    permission_classes = [IsAuthenticated]

    def get_object(self, pk, user):
        # Helper method so I don't repeat the same lookup/404 try-except in get, put, and delete
        try:
            # this so it checks both the coffee's id (pk) AND that it belongs to the loggedin user
            return Coffee.objects.get(pk=pk, user=user)
        except Coffee.DoesNotExist:
            return None

    def get(self, request, pk):
        coffee = self.get_object(pk, request.user)
        if not coffee:
            return Response({'error': 'Coffee not found'}, status=status.HTTP_404_NOT_FOUND)
        return Response(CoffeeSerializer(coffee).data, status=status.HTTP_200_OK)

    def put(self, request, pk):
        coffee = self.get_object(pk, request.user)
        if not coffee:
            return Response({'error': 'Coffee not found'}, status=status.HTTP_404_NOT_FOUND)
        # partial=True lets me update just one field, like tasting_notes, without resending the whole bag
        serializer = CoffeeSerializer(coffee, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        coffee = self.get_object(pk, request.user)
        if not coffee:
            return Response({'error': 'Coffee not found'}, status=status.HTTP_404_NOT_FOUND)
        coffee.delete()
        # 204 No Content is the standard REST response when a delete succeeds
        return Response(status=status.HTTP_204_NO_CONTENT)