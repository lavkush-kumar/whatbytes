from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import json
from .models import Doctor


@csrf_exempt
def doctor_list(request):
    if request.method == 'GET':
        doctors = Doctor.objects.all()
        data = []
        for doctor in doctors:
            data.append({
                'id': doctor.id,
                'first_name': doctor.first_name,
                'last_name': doctor.last_name,
                'specialty': doctor.specialty,
                'license_number': doctor.license_number,
                'phone_number': doctor.phone_number,
                'email': doctor.email,
                'address': doctor.address,
                'years_of_experience': doctor.years_of_experience,
                'education': doctor.education,
                'bio': doctor.bio,
                'consultation_fee': float(doctor.consultation_fee),
                'is_available': doctor.is_available,
                'created_at': doctor.created_at,
                'updated_at': doctor.updated_at
            })
        return JsonResponse(data, safe=False)
    
    elif request.method == 'POST':
        try:
            data = json.loads(request.body)
            doctor = Doctor.objects.create(**data)
            return JsonResponse({
                'id': doctor.id,
                'first_name': doctor.first_name,
                'last_name': doctor.last_name,
                'specialty': doctor.specialty,
                'license_number': doctor.license_number,
                'phone_number': doctor.phone_number,
                'email': doctor.email,
                'address': doctor.address,
                'years_of_experience': doctor.years_of_experience,
                'education': doctor.education,
                'bio': doctor.bio,
                'consultation_fee': float(doctor.consultation_fee),
                'is_available': doctor.is_available,
                'created_at': doctor.created_at,
                'updated_at': doctor.updated_at
            }, status=201)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    
    return JsonResponse({'error': 'Method not allowed'}, status=405)


@csrf_exempt
def doctor_detail(request, doctor_id):
    try:
        doctor = Doctor.objects.get(id=doctor_id)
    except Doctor.DoesNotExist:
        return JsonResponse({'error': 'Doctor not found'}, status=404)
    
    if request.method == 'GET':
        return JsonResponse({
            'id': doctor.id,
            'first_name': doctor.first_name,
            'last_name': doctor.last_name,
            'specialty': doctor.specialty,
            'license_number': doctor.license_number,
            'phone_number': doctor.phone_number,
            'email': doctor.email,
            'address': doctor.address,
            'years_of_experience': doctor.years_of_experience,
            'education': doctor.education,
            'bio': doctor.bio,
            'consultation_fee': float(doctor.consultation_fee),
            'is_available': doctor.is_available,
            'created_at': doctor.created_at,
            'updated_at': doctor.updated_at
        })
    
    elif request.method == 'PUT':
        try:
            data = json.loads(request.body)
            for key, value in data.items():
                setattr(doctor, key, value)
            doctor.save()
            return JsonResponse({
                'id': doctor.id,
                'first_name': doctor.first_name,
                'last_name': doctor.last_name,
                'specialty': doctor.specialty,
                'license_number': doctor.license_number,
                'phone_number': doctor.phone_number,
                'email': doctor.email,
                'address': doctor.address,
                'years_of_experience': doctor.years_of_experience,
                'education': doctor.education,
                'bio': doctor.bio,
                'consultation_fee': float(doctor.consultation_fee),
                'is_available': doctor.is_available,
                'created_at': doctor.created_at,
                'updated_at': doctor.updated_at
            })
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    
    elif request.method == 'DELETE':
        doctor.delete()
        return JsonResponse({'message': 'Doctor deleted successfully'}, status=200)
    
    return JsonResponse({'error': 'Method not allowed'}, status=405)