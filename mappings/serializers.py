from rest_framework import serializers
from .models import PatientDoctorMapping
from patients.serializers import PatientSerializer
from doctors.serializers import DoctorSerializer


class PatientDoctorMappingSerializer(serializers.ModelSerializer):
    patient_details = PatientSerializer(source='patient', read_only=True)
    doctor_details = DoctorSerializer(source='doctor', read_only=True)
    
    class Meta:
        model = PatientDoctorMapping
        fields = [
            'id', 'patient', 'doctor', 'patient_details', 'doctor_details',
            'assigned_date', 'notes', 'is_active'
        ]
        read_only_fields = ['id', 'assigned_date']
    
    def create(self, validated_data):
        # Ensure the patient belongs to the authenticated user
        patient = validated_data['patient']
        if patient.user != self.context['request'].user:
            raise serializers.ValidationError("You can only assign doctors to your own patients.")
        return super().create(validated_data)