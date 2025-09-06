#!/usr/bin/env python3
"""
Simple API test script for the Healthcare Management System
"""

import requests
import json
import time

# Wait for server to start
print("⏳ Waiting for Django server to start...")
time.sleep(3)

API_BASE = "http://127.0.0.1:8000/api"

def test_api():
    print("🏥 Testing Healthcare Management System API")
    print("=" * 50)
    
    # Test 1: Register a new user
    print("\n1️⃣ Testing user registration...")
    register_data = {
        "name": "Test User 3",
        "email": "test3@example.com",
        "password": "testpass123",
        "password_confirm": "testpass123"
    }
    
    try:
        response = requests.post(f"{API_BASE}/auth/register/", json=register_data)
        if response.status_code == 201:
            print("✅ User registration successful!")
            user_data = response.json()
            print(f"   User ID: {user_data['user']['id']}")
            print(f"   User Name: {user_data['user']['name']}")
            print(f"   User Email: {user_data['user']['email']}")
        else:
            print(f"❌ Registration failed: {response.status_code}")
            print(f"   Response: {response.text}")
            return
    except requests.exceptions.ConnectionError:
        print("❌ Cannot connect to server. Make sure Django is running on port 8000")
        return
    except Exception as e:
        print(f"❌ Registration error: {e}")
        return
    
    # Test 2: Login
    print("\n2️⃣ Testing user login...")
    login_data = {
        "email": "test3@example.com",
        "password": "testpass123"
    }
    
    try:
        response = requests.post(f"{API_BASE}/auth/login/", json=login_data)
        if response.status_code == 200:
            print("✅ User login successful!")
            login_data = response.json()
            print(f"   User Name: {login_data['user']['name']}")
            print(f"   User Email: {login_data['user']['email']}")
        else:
            print(f"❌ Login failed: {response.status_code}")
            print(f"   Response: {response.text}")
            return
    except Exception as e:
        print(f"❌ Login error: {e}")
        return
    
    # Test 3: Add a patient
    print("\n3️⃣ Testing patient creation...")
    patient_data = {
        "first_name": "John",
        "last_name": "Doe",
        "date_of_birth": "1990-01-01",
        "gender": "M",
        "phone_number": "123-456-7890",
        "email": "john.doe@example.com",
        "address": "123 Main St, City, State",
        "emergency_contact_name": "Jane Doe",
        "emergency_contact_phone": "098-765-4321",
        "medical_history": "No known allergies"
    }
    
    headers = {"Content-Type": "application/json"}
    
    try:
        response = requests.post(f"{API_BASE}/patients/", json=patient_data, headers=headers)
        if response.status_code == 201:
            print("✅ Patient creation successful!")
            patient = response.json()
            print(f"   Patient ID: {patient['id']}")
            print(f"   Patient Name: {patient['first_name']} {patient['last_name']}")
        else:
            print(f"❌ Patient creation failed: {response.status_code}")
            print(f"   Response: {response.text}")
    except Exception as e:
        print(f"❌ Patient creation error: {e}")
    
    # Test 4: Add a doctor
    print("\n4️⃣ Testing doctor creation...")
    doctor_data = {
        "first_name": "Dr. Jane",
        "last_name": "Smith",
        "specialty": "CARDIOLOGY",
        "license_number": "MD123456",
        "phone_number": "555-123-4567",
        "email": "jane.smith@hospital.com",
        "address": "456 Medical Center Dr",
        "years_of_experience": 10,
        "consultation_fee": 150.00,
        "education": "MD from Harvard Medical School",
        "bio": "Experienced cardiologist with 10 years of practice"
    }
    
    try:
        response = requests.post(f"{API_BASE}/doctors/", json=doctor_data, headers=headers)
        if response.status_code == 201:
            print("✅ Doctor creation successful!")
            doctor = response.json()
            print(f"   Doctor ID: {doctor['id']}")
            print(f"   Doctor Name: {doctor['first_name']} {doctor['last_name']}")
            print(f"   Specialty: {doctor['specialty']}")
        else:
            print(f"❌ Doctor creation failed: {response.status_code}")
            print(f"   Response: {response.text}")
    except Exception as e:
        print(f"❌ Doctor creation error: {e}")
    
    # Test 5: Get all patients
    print("\n5️⃣ Testing patient retrieval...")
    try:
        response = requests.get(f"{API_BASE}/patients/", headers=headers)
        if response.status_code == 200:
            patients = response.json()
            print(f"✅ Retrieved {len(patients)} patients")
            for patient in patients:
                print(f"   - {patient['first_name']} {patient['last_name']} (ID: {patient['id']})")
        else:
            print(f"❌ Patient retrieval failed: {response.status_code}")
    except Exception as e:
        print(f"❌ Patient retrieval error: {e}")
    
    # Test 6: Get all doctors
    print("\n6️⃣ Testing doctor retrieval...")
    try:
        response = requests.get(f"{API_BASE}/doctors/", headers=headers)
        if response.status_code == 200:
            doctors = response.json()
            print(f"✅ Retrieved {len(doctors)} doctors")
            for doctor in doctors:
                print(f"   - Dr. {doctor['first_name']} {doctor['last_name']} - {doctor['specialty']} (ID: {doctor['id']})")
        else:
            print(f"❌ Doctor retrieval failed: {response.status_code}")
    except Exception as e:
        print(f"❌ Doctor retrieval error: {e}")
    
    print("\n" + "=" * 50)
    print("🎉 API testing completed!")
    print("\n📱 Frontend: Open 'simple_frontend.html' in your browser")
    print("🔧 Backend API: http://127.0.0.1:8000/api/")
    print("📊 Django Admin: http://127.0.0.1:8000/admin/")

if __name__ == "__main__":
    test_api()
