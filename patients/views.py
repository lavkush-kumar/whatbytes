from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import json
from .models import Patient


@csrf_exempt
def patient_list(request):
    if request.method == 'GET':
        patients = Patient.objects.all()
        data = []
        for patient in patients:
            data.append({
                'id': patient.id,
                'first_name': patient.first_name,
                'last_name': patient.last_name,
                'date_of_birth': patient.date_of_birth,
                'gender': patient.gender,
                'phone_number': patient.phone_number,
                'email': patient.email,
                'address': patient.address,
                'medical_history': patient.medical_history,
                'emergency_contact_name': patient.emergency_contact_name,
                'emergency_contact_phone': patient.emergency_contact_phone,
                'created_at': patient.created_at,
                'updated_at': patient.updated_at
            })
        return JsonResponse(data, safe=False)
    
    elif request.method == 'POST':
        try:
            data = json.loads(request.body)
            patient = Patient.objects.create(**data)
            return JsonResponse({
                'id': patient.id,
                'first_name': patient.first_name,
                'last_name': patient.last_name,
                'date_of_birth': patient.date_of_birth,
                'gender': patient.gender,
                'phone_number': patient.phone_number,
                'email': patient.email,
                'address': patient.address,
                'medical_history': patient.medical_history,
                'emergency_contact_name': patient.emergency_contact_name,
                'emergency_contact_phone': patient.emergency_contact_phone,
                'created_at': patient.created_at,
                'updated_at': patient.updated_at
            }, status=201)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    
    return JsonResponse({'error': 'Method not allowed'}, status=405)


@csrf_exempt
def patient_detail(request, patient_id):
    try:
        patient = Patient.objects.get(id=patient_id)
    except Patient.DoesNotExist:
        return JsonResponse({'error': 'Patient not found'}, status=404)
    
    if request.method == 'GET':
        return JsonResponse({
            'id': patient.id,
            'first_name': patient.first_name,
            'last_name': patient.last_name,
            'date_of_birth': patient.date_of_birth,
            'gender': patient.gender,
            'phone_number': patient.phone_number,
            'email': patient.email,
            'address': patient.address,
            'medical_history': patient.medical_history,
            'emergency_contact_name': patient.emergency_contact_name,
            'emergency_contact_phone': patient.emergency_contact_phone,
            'created_at': patient.created_at,
            'updated_at': patient.updated_at
        })
    
    elif request.method == 'PUT':
        try:
            data = json.loads(request.body)
            for key, value in data.items():
                setattr(patient, key, value)
            patient.save()
            return JsonResponse({
                'id': patient.id,
                'first_name': patient.first_name,
                'last_name': patient.last_name,
                'date_of_birth': patient.date_of_birth,
                'gender': patient.gender,
                'phone_number': patient.phone_number,
                'email': patient.email,
                'address': patient.address,
                'medical_history': patient.medical_history,
                'emergency_contact_name': patient.emergency_contact_name,
                'emergency_contact_phone': patient.emergency_contact_phone,
                'created_at': patient.created_at,
                'updated_at': patient.updated_at
            })
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    
    elif request.method == 'DELETE':
        patient.delete()
        return JsonResponse({'message': 'Patient deleted successfully'}, status=200)
    
    return JsonResponse({'error': 'Method not allowed'}, status=405)