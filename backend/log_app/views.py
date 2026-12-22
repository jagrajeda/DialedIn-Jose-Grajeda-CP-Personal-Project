# Adding this now for my gemini API for the brew diagnostic - this lets me read environment variables like GEMINI_API_KEY from my .env file without hardcoding secrets
import os
# this lets my Djnago server send HTTP requests (like POST) to external APIs such as Gemini
import requests
# DRF decorators that turn a plain Python function into an API view and lets me lock it to logged-in users
from rest_framework.decorators import api_view, permission_classes
# from django.shortcuts import render
from rest_framework import status
# same as in other view, locks down every view so only a logged-in user with a valid token can hit them
from rest_framework.permissions import IsAuthenticated
# DRF's Response converts Python dicts/lists into JSON automatically
from rest_framework.response import Response
# Base class I inherit from so I can write explicit get(), post(), put(), delete() methods
from rest_framework.views import APIView

# Imports my Coffee model so I can verify a user actually owns the bag they're logging a shot for
from coffee_app.models import Coffee
# My own BrewLog model and serializer from this same log_app folder
from .models import BrewLog, EquipmentPreset
from .serializers import BrewLogSerializer, EquipmentPresetSerializer


class BrewLogListCreateView(APIView):
    # Only logged-In users can view their brew logs or log a new shot
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Filters strictly by request.user so I only get my own brew logs, newest first
        logs = BrewLog.objects.filter(user=request.user).order_by('-created_at')
        # Optional query param (?coffee=1) so I can filter logs down to one specific coffee bag later
        coffee_id = request.query_params.get('coffee')
        if coffee_id:
            logs = logs.filter(coffee_id=coffee_id)
        # many=True tells DRF I'm serializing a list of objects, not just one
        serializer = BrewLogSerializer(logs, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        # Feeds the incoming JSON from Postman/React into my serializer for validation
        serializer = BrewLogSerializer(data=request.data)
        if serializer.is_valid():
            # Grab the coffee id the serializer validated and make sure it belongs to the logged-in user
            coffee = serializer.validated_data.get('coffee')
            if coffee.user != request.user:
                return Response(
                    {'error': 'You can only log brews for your own coffee bags'},
                    status=status.HTTP_403_FORBIDDEN,
                )
            # Attaches the logged-in user automatically since I kept 'user' out of the serializer fields
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        # Sends back exact field errors with a 400 if something required is missing or invalid
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class BrewLogDetailView(APIView):
    # Same auth lock here so nobody can view, edit, or delete someone else's brew log
    permission_classes = [IsAuthenticated]

    def get_object(self, pk, user):
        # Helper method so I don't repeat the same lookup/404 try-except in get, put, and delete
        try:
            # Checks both the log's id (pk) AND that it belongs to the logged-in user
            return BrewLog.objects.get(pk=pk, user=user)
        except BrewLog.DoesNotExist:
            return None

    def get(self, request, pk):
        log = self.get_object(pk, request.user)
        if not log:
            return Response({'error': 'Brew log not found'}, status=status.HTTP_404_NOT_FOUND)
        return Response(BrewLogSerializer(log).data, status=status.HTTP_200_OK)

    def put(self, request, pk):
        log = self.get_object(pk, request.user)
        if not log:
            return Response({'error': 'Brew log not found'}, status=status.HTTP_404_NOT_FOUND)
        # partial=True lets me update just one field (like rating or notes) without resending the whole shot
        serializer = BrewLogSerializer(log, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def patch(self, request, pk):
        # The React edit form sends PATCH; put() above is already a partial update, so reuse it
        return self.put(request, pk)

    def delete(self, request, pk):
        log = self.get_object(pk, request.user)
        if not log:
            return Response({'error': 'Brew log not found'}, status=status.HTTP_404_NOT_FOUND)
        log.delete()
        # 204 No Content is the standard REST response when a delete succeeds
        return Response(status=status.HTTP_204_NO_CONTENT)

# this calls the Gemini API serverside to diagnose a specific brew shot using its logged metrics
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def diagnose_brew_log(request, pk):
    # Only allow the owner of the brew log to request a diagnosis
    try:
        log = BrewLog.objects.select_related('coffee').get(pk=pk, user=request.user)
    except BrewLog.DoesNotExist:
        return Response({'error': 'Brew log not found.'}, status=status.HTTP_404_NOT_FOUND)

    # pull my API key from the server environment .never exposed to the frontend!
    api_key = os.getenv('GEMINI_API_KEY')
    if not api_key:
        return Response({'error': 'GEMINI_API_KEY is not configured on the server.'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    # adding this alculate the brew ratio (yield / dose) so Gemini doesn't have to guess or do mental math - also because not having this threw a bug
    ratio = round(float(log.yield_grams) / float(log.dose_grams), 2) if log.dose_grams else 'N/A'

    # to build a focused prompt from the shot parameters and tasting notes - 
    prompt = (
        "You are an expert specialty coffee barista and extraction nerd (think methodical, evidence-driven dial-in like James Hoffmann and Lance Hedrick). "
        "Diagnose this brew in 2-3 concise, actionable sentences using extraction physics appropriate to the specific brew method and equipment listed.\n"
        "Rules:\n"
        "1. Taste overrides numbers: Always treat the user's tasting notes and rating as ground truth. "
        "Do NOT diagnose under- or over-extraction solely from time, dose, or ratio if they report balance and sweetness without sourness, bitterness, or astringency.\n"
        "2. Use the physics of the listed method & gear: Tailor your advice strictly to the Brew Method, Equipment/Prep, and any notes provided "
        "(e.g., evaluate basket size/headspace/pre-infusion only for espresso; bloom/pour structure for pour-over; steep time/agitation/filter type for AeroPress or French Press; "
        "ratio/heat/boil control for Moka Pot, percolator, or boiler/cowboy coffee). Never apply espresso benchmarks to non-espresso brews.\n"
        "3. Match tweaks to the rating: If the user rates a brew 4/5 or 5/5 and enjoys it, suggest small, optional refinements (or holding parameters steady) "
        "instead of disruptive changes. Recommend only the 1-2 highest-impact variables next.\n"
        "4. Never assume unstated hardware: If Equipment/Prep is missing, do NOT tell the user to change dose/basket size as if you know their hardware capacity—frame any dose or gear suggestion conditionally (e.g., 'if your basket allows...') or stick to universal variables like grind size, ratio, or contact time.\n"
        "5. Non-coffee / troll entries: Roasters and home roasters often use wild, funny, or obscure coffee names—never flag an entry as fake based solely on the name. "
        "However, if the substance, tasting notes, or brew details clearly describe something that is NOT coffee (e.g., pocket lint, sock sweat, motor oil, gravel, soup) or obvious satire, "
        "skip real extraction advice and instead reply with a short, deadpan, humorous PG barista critique playing along with the joke (2-3 sentences).\n"
        "6. Temperature sanity check: Generally, more normal hot coffee brewing falls roughly between 80°C–98°C (176°F–208°F; ~85°C–93°C / 185°F–200°F for dark-to-medium roasts, up to ~96°C–98°C / 205°F–208°F for light roasts). "
        "If a hot brew method (Espresso, Pour-Over, Drip, French Press, AeroPress, Moka Pot, Open Pot, Instant) has a logged water temperature below 60°C (140°F), treat it as a likely typo or °C/°F unit mix-up (e.g., entering 88 while in °F mode). "
        "Do NOT diagnose the brew as stalled by ice-cold water; instead, briefly point out the discrepancy, show both units, ask the user to double-check and edit their logged brew temperature, and invite them to run Diagnose Brew again.\n"
        f"Coffee: {log.coffee.roaster} - {log.coffee.name} ({log.coffee.roast_level} roast)\n"
        f"Method: {log.brew_method}\n"
        f"Dose: {log.dose_grams}g | Yield/Water: {log.yield_grams}g (Ratio 1:{ratio}) | Time: {log.brew_time_seconds or 'N/A'}s\n"
        f"Grind setting: {log.grind_setting or 'N/A'} | Water temp: {log.water_temp_c or 'N/A'}°C\n"
        f"Rating: {log.rating or 'N/A'}/5\n"
        f"Equipment / Prep: {log.equipment or 'Not specified'}\n"
        f"Tasting/dial-in notes: {log.notes or 'None provided'}"
    )

    # url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent" -this was causing issues 
    # url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen:generateContent" - this then started causing issues
    # url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent" - then this acted up
    url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"
    headers = {
        "Content-Type": "application/json",
        "x-goog-api-key": api_key,
    }
    payload = {
        "contents": [{"parts": [{"text": prompt}]}]
    }

    # try:
    #     res = requests.post(url, headers=headers, json=payload, timeout=15)
    #     res.raise_for_status()
    #     data = res.json()
    #     diagnosis_text = data['candidates'][0]['content']['parts'][0]['text'].strip()
    # except requests.RequestException as e:
    #     return Response({'error': f'Gemini API request failed: {str(e)}'}, status=status.HTTP_502_BAD_GATEWAY)
    # except (KeyError, IndexError):
    #     return Response({'error': 'Unexpected response format from Gemini API.'}, status=status.HTTP_502_BAD_GATEWAY)
    try:
        res = requests.post(url, headers=headers, json=payload, timeout=45)
        if not res.ok:
            return Response(
                {'error': f'Gemini API returned {res.status_code}: {res.text}'},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        data = res.json()
        diagnosis_text = data['candidates'][0]['content']['parts'][0]['text'].strip()
    except requests.RequestException as e:
        return Response({'error': f'Gemini API request failed: {str(e)}'}, status=status.HTTP_502_BAD_GATEWAY)
    except (KeyError, IndexError):
        return Response({'error': 'Unexpected response format from Gemini API.'}, status=status.HTTP_502_BAD_GATEWAY)

    # Save the diagnosis right on the BrewLog row so I don't have to re-query it every reload
    log.ai_diagnosis = diagnosis_text
    log.save()

    return Response(BrewLogSerializer(log).data, status=status.HTTP_200_OK)

class PublicBrewLogListView(APIView):
    # this erturns only brew logs users opted to share on the Discover feed, by newest first
    permission_classes = [IsAuthenticated]

    def get(self, request):
        logs = BrewLog.objects.filter(is_public=True).order_by('-created_at')
        serializer = BrewLogSerializer(logs, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def equipment_list_create(request):
    if request.method == 'GET':
        # Only return the logged-in user's own saved gear setups
        presets = EquipmentPreset.objects.filter(user=request.user).order_by('-created_at')
        serializer = EquipmentPresetSerializer(presets, many=True)
        return Response(serializer.data)

    if request.method == 'POST':
        serializer = EquipmentPresetSerializer(data=request.data)
        if serializer.is_valid():
            # Automatically attach the logged-in user so nobody can spoof another user's profile
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def equipment_delete(request, pk):
    try:
        preset = EquipmentPreset.objects.get(pk=pk, user=request.user)
    except EquipmentPreset.DoesNotExist:
        return Response({'error': 'Equipment preset not found.'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'DELETE':
        preset.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    serializer = EquipmentPresetSerializer(preset, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)    
# Create your views here.