from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import json
from .models import PatientDoctorMapping


@csrf_exempt
def mapping_list(request):
    if request.method == 'GET':
        mappings = PatientDoctorMapping.objects.all()
        data = []
        for mapping in mappings:
            data.append({
                'id': mapping.id,
                'patient_id': mapping.patient.id,
                'patient_name': mapping.patient.full_name,
                'doctor_id': mapping.doctor.id,
                'doctor_name': mapping.doctor.full_name,
                'assigned_date': mapping.assigned_date,
                'notes': mapping.notes,
                'is_active': mapping.is_active
            })
        return JsonResponse(data, safe=False)
    
    elif request.method == 'POST':
        try:
            data = json.loads(request.body)
            mapping = PatientDoctorMapping.objects.create(**data)
            return JsonResponse({
                'id': mapping.id,
                'patient_id': mapping.patient.id,
                'patient_name': mapping.patient.full_name,
                'doctor_id': mapping.doctor.id,
                'doctor_name': mapping.doctor.full_name,
                'assigned_date': mapping.assigned_date,
                'notes': mapping.notes,
                'is_active': mapping.is_active
            }, status=201)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    
    return JsonResponse({'error': 'Method not allowed'}, status=405)


@csrf_exempt
def mapping_detail(request, mapping_id):
    try:
        mapping = PatientDoctorMapping.objects.get(id=mapping_id)
    except PatientDoctorMapping.DoesNotExist:
        return JsonResponse({'error': 'Mapping not found'}, status=404)
    
    if request.method == 'GET':
        return JsonResponse({
            'id': mapping.id,
            'patient_id': mapping.patient.id,
            'patient_name': mapping.patient.full_name,
            'doctor_id': mapping.doctor.id,
            'doctor_name': mapping.doctor.full_name,
            'assigned_date': mapping.assigned_date,
            'notes': mapping.notes,
            'is_active': mapping.is_active
        })
    
    elif request.method == 'PUT':
        try:
            data = json.loads(request.body)
            for key, value in data.items():
                setattr(mapping, key, value)
            mapping.save()
            return JsonResponse({
                'id': mapping.id,
                'patient_id': mapping.patient.id,
                'patient_name': mapping.patient.full_name,
                'doctor_id': mapping.doctor.id,
                'doctor_name': mapping.doctor.full_name,
                'assigned_date': mapping.assigned_date,
                'notes': mapping.notes,
                'is_active': mapping.is_active
            })
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    
    elif request.method == 'DELETE':
        mapping.delete()
        return JsonResponse({'message': 'Mapping deleted successfully'}, status=200)
    
    return JsonResponse({'error': 'Method not allowed'}, status=405)