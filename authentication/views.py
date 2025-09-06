from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth import authenticate
from django.contrib.auth.hashers import make_password
import json
from .models import User


@csrf_exempt
def register(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            name = data.get('name')
            email = data.get('email')
            password = data.get('password')
            password_confirm = data.get('password_confirm')
            
            if not all([name, email, password, password_confirm]):
                return JsonResponse({'error': 'All fields are required'}, status=400)
            
            if password != password_confirm:
                return JsonResponse({'error': 'Passwords do not match'}, status=400)
            
            if User.objects.filter(email=email).exists():
                return JsonResponse({'error': 'User already exists with this email'}, status=400)
            
            user = User.objects.create(
                username=email,  # Use email as username
                name=name,
                email=email,
                password=make_password(password)
            )
            
            return JsonResponse({
                'message': 'User registered successfully',
                'user': {
                    'id': user.id,
                    'name': user.name,
                    'email': user.email
                },
                'tokens': {
                    'access': 'demo_token_' + str(user.id)
                }
            }, status=201)
            
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    
    return JsonResponse({'error': 'Method not allowed'}, status=405)


@csrf_exempt
def login(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            email = data.get('email')
            password = data.get('password')
            
            if not all([email, password]):
                return JsonResponse({'error': 'Email and password are required'}, status=400)
            
            user = authenticate(request, username=email, password=password)
            if user:
                return JsonResponse({
                    'message': 'Login successful',
                    'user': {
                        'id': user.id,
                        'name': user.name,
                        'email': user.email
                    },
                    'tokens': {
                        'access': 'demo_token_' + str(user.id)
                    }
                }, status=200)
            else:
                return JsonResponse({'error': 'Invalid credentials'}, status=401)
                
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    
    return JsonResponse({'error': 'Method not allowed'}, status=405)


@csrf_exempt
def profile(request):
    if request.method == 'GET':
        return JsonResponse({
            'message': 'Profile endpoint - authentication not implemented in this demo'
        }, status=200)
    
    return JsonResponse({'error': 'Method not allowed'}, status=405)