// Global variables
let currentUser = null;
let authToken = null;
let currentEditingId = null;

// API Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// DOM Elements
const navMenu = document.getElementById('nav-menu');
const navToggle = document.getElementById('nav-toggle');
const authSection = document.getElementById('auth-section');
const contentSections = document.querySelectorAll('.content-section');
const navLinks = document.querySelectorAll('.nav-link');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    checkAuthStatus();
});

// Initialize application
function initializeApp() {
    // Check for stored auth token
    authToken = localStorage.getItem('authToken');
    currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    
    if (authToken && currentUser) {
        showMainApp();
        loadDashboardData();
    } else {
        showAuthSection();
    }
}

// Setup event listeners
function setupEventListeners() {
    // Navigation toggle for mobile
    navToggle.addEventListener('click', toggleMobileMenu);
    
    // Navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.getAttribute('data-section');
            if (section) {
                showSection(section);
                closeMobileMenu();
            }
        });
    });

    // Auth forms
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('register-form').addEventListener('submit', handleRegister);
    
    // Auth tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            switchAuthTab(e.target.getAttribute('data-tab'));
        });
    });

    // Logout
    document.getElementById('logout-btn').addEventListener('click', handleLogout);

    // Modal controls
    setupModalControls();
    
    // Data management
    setupDataManagement();
}

// Authentication functions
async function handleLogin(e) {
    e.preventDefault();
    showLoading(true);
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            authToken = data.token;
            currentUser = data.user;
            
            localStorage.setItem('authToken', authToken);
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            showMainApp();
            loadDashboardData();
            showToast('Login successful!', 'success');
        } else {
            showToast(data.error || 'Login failed', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showToast('Network error. Please try again.', 'error');
    } finally {
        showLoading(false);
    }
}

async function handleRegister(e) {
    e.preventDefault();
    showLoading(true);
    
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;
    
    if (password !== confirmPassword) {
        showToast('Passwords do not match', 'error');
        showLoading(false);
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name, email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            authToken = data.token;
            currentUser = data.user;
            
            localStorage.setItem('authToken', authToken);
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            showMainApp();
            loadDashboardData();
            showToast('Registration successful!', 'success');
        } else {
            showToast(data.error || 'Registration failed', 'error');
        }
    } catch (error) {
        console.error('Registration error:', error);
        showToast('Network error. Please try again.', 'error');
    } finally {
        showLoading(false);
    }
}

function handleLogout() {
    authToken = null;
    currentUser = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    showAuthSection();
    showToast('Logged out successfully', 'info');
}

function checkAuthStatus() {
    if (authToken && currentUser) {
        showMainApp();
    } else {
        showAuthSection();
    }
}

// UI Functions
function showAuthSection() {
    authSection.style.display = 'flex';
    document.querySelectorAll('.content-section').forEach(section => {
        section.style.display = 'none';
    });
}

function showMainApp() {
    authSection.style.display = 'none';
    showSection('dashboard');
    updateUserInfo();
}

function showSection(sectionName) {
    contentSections.forEach(section => {
        section.classList.remove('active');
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
    });
    
    document.getElementById(sectionName).classList.add('active');
    document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');
    
    // Load section data
    switch(sectionName) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'patients':
            loadPatients();
            break;
        case 'doctors':
            loadDoctors();
            break;
        case 'mappings':
            loadMappings();
            break;
    }
}

function updateUserInfo() {
    if (currentUser) {
        document.getElementById('user-name').textContent = currentUser.name;
        document.getElementById('user-email').textContent = currentUser.email;
    }
}

function switchAuthTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));
    
    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
    document.getElementById(`${tab}-form`).classList.add('active');
}

function toggleMobileMenu() {
    navMenu.classList.toggle('active');
    navToggle.classList.toggle('active');
}

function closeMobileMenu() {
    navMenu.classList.remove('active');
    navToggle.classList.remove('active');
}

// API Helper Functions
async function apiRequest(endpoint, options = {}) {
    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...(authToken && { 'Authorization': `Bearer ${authToken}` })
        },
        ...options
    };
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.error || 'API request failed');
    }
    
    return data;
}

// Dashboard Functions
async function loadDashboardData() {
    try {
        showLoading(true);
        
        const [patientsData, doctorsData, mappingsData] = await Promise.all([
            apiRequest('/patients'),
            apiRequest('/doctors'),
            apiRequest('/mappings')
        ]);
        
        // Update stats
        document.getElementById('total-patients').textContent = patientsData.patients?.length || 0;
        document.getElementById('total-doctors').textContent = doctorsData.doctors?.length || 0;
        document.getElementById('total-assignments').textContent = mappingsData.mappings?.length || 0;
        document.getElementById('upcoming-appointments').textContent = '0'; // Placeholder
        
        // Load recent activity
        loadRecentActivity(patientsData.patients, doctorsData.doctors, mappingsData.mappings);
        
    } catch (error) {
        console.error('Dashboard load error:', error);
        showToast('Failed to load dashboard data', 'error');
    } finally {
        showLoading(false);
    }
}

function loadRecentActivity(patients, doctors, mappings) {
    const activityList = document.getElementById('recent-activity-list');
    const activities = [];
    
    // Add recent patients
    patients?.slice(0, 3).forEach(patient => {
        activities.push({
            type: 'patient',
            title: `New patient added: ${patient.firstName} ${patient.lastName}`,
            time: new Date(patient.createdAt).toLocaleDateString(),
            icon: 'fas fa-user-injured'
        });
    });
    
    // Add recent doctors
    doctors?.slice(0, 3).forEach(doctor => {
        activities.push({
            type: 'doctor',
            title: `New doctor added: Dr. ${doctor.firstName} ${doctor.lastName}`,
            time: new Date(doctor.createdAt).toLocaleDateString(),
            icon: 'fas fa-user-md'
        });
    });
    
    // Add recent mappings
    mappings?.slice(0, 3).forEach(mapping => {
        activities.push({
            type: 'mapping',
            title: `Patient assigned to doctor`,
            time: new Date(mapping.assignedDate).toLocaleDateString(),
            icon: 'fas fa-link'
        });
    });
    
    // Sort by time and take latest 5
    activities.sort((a, b) => new Date(b.time) - new Date(a.time));
    activities.splice(5);
    
    activityList.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
                <i class="${activity.icon}"></i>
            </div>
            <div class="activity-content">
                <h4>${activity.title}</h4>
                <p class="activity-time">${activity.time}</p>
            </div>
        </div>
    `).join('');
}

// Patient Management Functions
async function loadPatients() {
    try {
        showLoading(true);
        const data = await apiRequest('/patients');
        displayPatients(data.patients || []);
    } catch (error) {
        console.error('Load patients error:', error);
        showToast('Failed to load patients', 'error');
    } finally {
        showLoading(false);
    }
}

function displayPatients(patients) {
    const tbody = document.getElementById('patients-table-body');
    tbody.innerHTML = patients.map(patient => `
        <tr>
            <td>${patient.firstName} ${patient.lastName}</td>
            <td>${calculateAge(patient.dateOfBirth)}</td>
            <td>${patient.gender === 'M' ? 'Male' : patient.gender === 'F' ? 'Female' : 'Other'}</td>
            <td>${patient.phoneNumber}</td>
            <td>${patient.email || 'N/A'}</td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn edit" onclick="editPatient('${patient._id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete" onclick="deletePatient('${patient._id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

async function addPatient(patientData) {
    try {
        await apiRequest('/patients', {
            method: 'POST',
            body: JSON.stringify(patientData)
        });
        showToast('Patient added successfully', 'success');
        loadPatients();
        loadDashboardData();
    } catch (error) {
        console.error('Add patient error:', error);
        showToast(error.message || 'Failed to add patient', 'error');
    }
}

async function updatePatient(id, patientData) {
    try {
        await apiRequest(`/patients/${id}`, {
            method: 'PUT',
            body: JSON.stringify(patientData)
        });
        showToast('Patient updated successfully', 'success');
        loadPatients();
    } catch (error) {
        console.error('Update patient error:', error);
        showToast(error.message || 'Failed to update patient', 'error');
    }
}

async function deletePatient(id) {
    if (!confirm('Are you sure you want to delete this patient?')) return;
    
    try {
        await apiRequest(`/patients/${id}`, {
            method: 'DELETE'
        });
        showToast('Patient deleted successfully', 'success');
        loadPatients();
        loadDashboardData();
    } catch (error) {
        console.error('Delete patient error:', error);
        showToast(error.message || 'Failed to delete patient', 'error');
    }
}

// Doctor Management Functions
async function loadDoctors() {
    try {
        showLoading(true);
        const data = await apiRequest('/doctors');
        displayDoctors(data.doctors || []);
    } catch (error) {
        console.error('Load doctors error:', error);
        showToast('Failed to load doctors', 'error');
    } finally {
        showLoading(false);
    }
}

function displayDoctors(doctors) {
    const tbody = document.getElementById('doctors-table-body');
    tbody.innerHTML = doctors.map(doctor => `
        <tr>
            <td>Dr. ${doctor.firstName} ${doctor.lastName}</td>
            <td>${doctor.specialty}</td>
            <td>${doctor.yearsOfExperience} years</td>
            <td>${doctor.phoneNumber}</td>
            <td>${doctor.email}</td>
            <td>$${doctor.consultationFee}</td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn edit" onclick="editDoctor('${doctor._id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete" onclick="deleteDoctor('${doctor._id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

async function addDoctor(doctorData) {
    try {
        await apiRequest('/doctors', {
            method: 'POST',
            body: JSON.stringify(doctorData)
        });
        showToast('Doctor added successfully', 'success');
        loadDoctors();
        loadDashboardData();
    } catch (error) {
        console.error('Add doctor error:', error);
        showToast(error.message || 'Failed to add doctor', 'error');
    }
}

async function updateDoctor(id, doctorData) {
    try {
        await apiRequest(`/doctors/${id}`, {
            method: 'PUT',
            body: JSON.stringify(doctorData)
        });
        showToast('Doctor updated successfully', 'success');
        loadDoctors();
    } catch (error) {
        console.error('Update doctor error:', error);
        showToast(error.message || 'Failed to update doctor', 'error');
    }
}

async function deleteDoctor(id) {
    if (!confirm('Are you sure you want to delete this doctor?')) return;
    
    try {
        await apiRequest(`/doctors/${id}`, {
            method: 'DELETE'
        });
        showToast('Doctor deleted successfully', 'success');
        loadDoctors();
        loadDashboardData();
    } catch (error) {
        console.error('Delete doctor error:', error);
        showToast(error.message || 'Failed to delete doctor', 'error');
    }
}

// Mapping Management Functions
async function loadMappings() {
    try {
        showLoading(true);
        const data = await apiRequest('/mappings');
        displayMappings(data.mappings || []);
    } catch (error) {
        console.error('Load mappings error:', error);
        showToast('Failed to load assignments', 'error');
    } finally {
        showLoading(false);
    }
}

function displayMappings(mappings) {
    const tbody = document.getElementById('mappings-table-body');
    tbody.innerHTML = mappings.map(mapping => `
        <tr>
            <td>${mapping.patient?.firstName} ${mapping.patient?.lastName}</td>
            <td>Dr. ${mapping.doctor?.firstName} ${mapping.doctor?.lastName}</td>
            <td>${mapping.doctor?.specialty}</td>
            <td>${new Date(mapping.assignedDate).toLocaleDateString()}</td>
            <td><span class="status-badge status-${mapping.status}">${mapping.status}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn delete" onclick="deleteMapping('${mapping._id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

async function addMapping(mappingData) {
    try {
        await apiRequest('/mappings', {
            method: 'POST',
            body: JSON.stringify(mappingData)
        });
        showToast('Doctor assigned successfully', 'success');
        loadMappings();
        loadDashboardData();
    } catch (error) {
        console.error('Add mapping error:', error);
        showToast(error.message || 'Failed to assign doctor', 'error');
    }
}

async function deleteMapping(id) {
    if (!confirm('Are you sure you want to remove this assignment?')) return;
    
    try {
        await apiRequest(`/mappings/${id}`, {
            method: 'DELETE'
        });
        showToast('Assignment removed successfully', 'success');
        loadMappings();
        loadDashboardData();
    } catch (error) {
        console.error('Delete mapping error:', error);
        showToast(error.message || 'Failed to remove assignment', 'error');
    }
}

// Modal Functions
function setupModalControls() {
    // Patient modal
    document.getElementById('add-patient-btn').addEventListener('click', () => openPatientModal());
    document.getElementById('patient-form').addEventListener('submit', handlePatientSubmit);
    document.getElementById('cancel-patient').addEventListener('click', closePatientModal);
    
    // Doctor modal
    document.getElementById('add-doctor-btn').addEventListener('click', () => openDoctorModal());
    document.getElementById('doctor-form').addEventListener('submit', handleDoctorSubmit);
    document.getElementById('cancel-doctor').addEventListener('click', closeDoctorModal);
    
    // Mapping modal
    document.getElementById('add-mapping-btn').addEventListener('click', () => openMappingModal());
    document.getElementById('mapping-form').addEventListener('submit', handleMappingSubmit);
    document.getElementById('cancel-mapping').addEventListener('click', closeMappingModal);
    
    // Close modals on X click
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', (e) => {
            e.target.closest('.modal').classList.remove('active');
        });
    });
    
    // Close modals on outside click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });
}

function openPatientModal(patient = null) {
    const modal = document.getElementById('patient-modal');
    const form = document.getElementById('patient-form');
    const title = document.getElementById('patient-modal-title');
    
    if (patient) {
        title.textContent = 'Edit Patient';
        currentEditingId = patient._id;
        populatePatientForm(patient);
    } else {
        title.textContent = 'Add Patient';
        currentEditingId = null;
        form.reset();
    }
    
    modal.classList.add('active');
}

function closePatientModal() {
    document.getElementById('patient-modal').classList.remove('active');
    currentEditingId = null;
}

function populatePatientForm(patient) {
    document.getElementById('patient-first-name').value = patient.firstName || '';
    document.getElementById('patient-last-name').value = patient.lastName || '';
    document.getElementById('patient-dob').value = patient.dateOfBirth ? patient.dateOfBirth.split('T')[0] : '';
    document.getElementById('patient-gender').value = patient.gender || '';
    document.getElementById('patient-phone').value = patient.phoneNumber || '';
    document.getElementById('patient-email').value = patient.email || '';
    document.getElementById('patient-address').value = patient.address || '';
    document.getElementById('emergency-name').value = patient.emergencyContact?.name || '';
    document.getElementById('emergency-phone').value = patient.emergencyContact?.phone || '';
    document.getElementById('medical-history').value = patient.medicalHistory || '';
}

async function handlePatientSubmit(e) {
    e.preventDefault();
    
    const formData = {
        firstName: document.getElementById('patient-first-name').value,
        lastName: document.getElementById('patient-last-name').value,
        dateOfBirth: document.getElementById('patient-dob').value,
        gender: document.getElementById('patient-gender').value,
        phoneNumber: document.getElementById('patient-phone').value,
        email: document.getElementById('patient-email').value,
        address: document.getElementById('patient-address').value,
        emergencyContact: {
            name: document.getElementById('emergency-name').value,
            phone: document.getElementById('emergency-phone').value
        },
        medicalHistory: document.getElementById('medical-history').value
    };
    
    try {
        if (currentEditingId) {
            await updatePatient(currentEditingId, formData);
        } else {
            await addPatient(formData);
        }
        closePatientModal();
    } catch (error) {
        console.error('Patient form error:', error);
    }
}

function openDoctorModal(doctor = null) {
    const modal = document.getElementById('doctor-modal');
    const form = document.getElementById('doctor-form');
    const title = document.getElementById('doctor-modal-title');
    
    if (doctor) {
        title.textContent = 'Edit Doctor';
        currentEditingId = doctor._id;
        populateDoctorForm(doctor);
    } else {
        title.textContent = 'Add Doctor';
        currentEditingId = null;
        form.reset();
    }
    
    modal.classList.add('active');
}

function closeDoctorModal() {
    document.getElementById('doctor-modal').classList.remove('active');
    currentEditingId = null;
}

function populateDoctorForm(doctor) {
    document.getElementById('doctor-first-name').value = doctor.firstName || '';
    document.getElementById('doctor-last-name').value = doctor.lastName || '';
    document.getElementById('doctor-specialty').value = doctor.specialty || '';
    document.getElementById('doctor-license').value = doctor.licenseNumber || '';
    document.getElementById('doctor-phone').value = doctor.phoneNumber || '';
    document.getElementById('doctor-email').value = doctor.email || '';
    document.getElementById('doctor-experience').value = doctor.yearsOfExperience || '';
    document.getElementById('doctor-fee').value = doctor.consultationFee || '';
    document.getElementById('doctor-address').value = doctor.address || '';
    document.getElementById('doctor-education').value = doctor.education || '';
    document.getElementById('doctor-bio').value = doctor.bio || '';
}

async function handleDoctorSubmit(e) {
    e.preventDefault();
    
    const formData = {
        firstName: document.getElementById('doctor-first-name').value,
        lastName: document.getElementById('doctor-last-name').value,
        specialty: document.getElementById('doctor-specialty').value,
        licenseNumber: document.getElementById('doctor-license').value,
        phoneNumber: document.getElementById('doctor-phone').value,
        email: document.getElementById('doctor-email').value,
        yearsOfExperience: parseInt(document.getElementById('doctor-experience').value),
        consultationFee: parseFloat(document.getElementById('doctor-fee').value),
        address: document.getElementById('doctor-address').value,
        education: document.getElementById('doctor-education').value,
        bio: document.getElementById('doctor-bio').value
    };
    
    try {
        if (currentEditingId) {
            await updateDoctor(currentEditingId, formData);
        } else {
            await addDoctor(formData);
        }
        closeDoctorModal();
    } catch (error) {
        console.error('Doctor form error:', error);
    }
}

async function openMappingModal() {
    const modal = document.getElementById('mapping-modal');
    const form = document.getElementById('mapping-form');
    
    // Load patients and doctors for dropdowns
    try {
        const [patientsData, doctorsData] = await Promise.all([
            apiRequest('/patients'),
            apiRequest('/doctors')
        ]);
        
        populateMappingDropdowns(patientsData.patients, doctorsData.doctors);
        modal.classList.add('active');
    } catch (error) {
        console.error('Load mapping data error:', error);
        showToast('Failed to load data for assignment', 'error');
    }
}

function closeMappingModal() {
    document.getElementById('mapping-modal').classList.remove('active');
}

function populateMappingDropdowns(patients, doctors) {
    const patientSelect = document.getElementById('mapping-patient');
    const doctorSelect = document.getElementById('mapping-doctor');
    
    patientSelect.innerHTML = '<option value="">Select Patient</option>' +
        patients.map(patient => `<option value="${patient._id}">${patient.firstName} ${patient.lastName}</option>`).join('');
    
    doctorSelect.innerHTML = '<option value="">Select Doctor</option>' +
        doctors.map(doctor => `<option value="${doctor._id}">Dr. ${doctor.firstName} ${doctor.lastName} - ${doctor.specialty}</option>`).join('');
}

async function handleMappingSubmit(e) {
    e.preventDefault();
    
    const formData = {
        patientId: document.getElementById('mapping-patient').value,
        doctorId: document.getElementById('mapping-doctor').value,
        notes: document.getElementById('mapping-notes').value
    };
    
    try {
        await addMapping(formData);
        closeMappingModal();
    } catch (error) {
        console.error('Mapping form error:', error);
    }
}

// Data Management Setup
function setupDataManagement() {
    // Patient search
    document.getElementById('patient-search').addEventListener('input', (e) => {
        const query = e.target.value;
        if (query.length > 2) {
            searchPatients(query);
        } else if (query.length === 0) {
            loadPatients();
        }
    });
    
    // Doctor search and filters
    document.getElementById('doctor-search').addEventListener('input', (e) => {
        const query = e.target.value;
        if (query.length > 2) {
            searchDoctors(query);
        } else if (query.length === 0) {
            loadDoctors();
        }
    });
    
    document.getElementById('specialty-filter').addEventListener('change', (e) => {
        filterDoctorsBySpecialty(e.target.value);
    });
}

async function searchPatients(query) {
    try {
        const data = await apiRequest(`/patients/search/${query}`);
        displayPatients(data.patients || []);
    } catch (error) {
        console.error('Search patients error:', error);
    }
}

async function searchDoctors(query) {
    try {
        const data = await apiRequest(`/doctors?search=${query}`);
        displayDoctors(data.doctors || []);
    } catch (error) {
        console.error('Search doctors error:', error);
    }
}

async function filterDoctorsBySpecialty(specialty) {
    try {
        const endpoint = specialty ? `/doctors/specialty/${specialty}` : '/doctors';
        const data = await apiRequest(endpoint);
        displayDoctors(data.doctors || []);
    } catch (error) {
        console.error('Filter doctors error:', error);
    }
}

// Edit functions (called from table buttons)
function editPatient(id) {
    // This would need to fetch the patient data first
    // For now, just open the modal
    openPatientModal();
}

function editDoctor(id) {
    // This would need to fetch the doctor data first
    // For now, just open the modal
    openDoctorModal();
}

// Utility Functions
function calculateAge(dateOfBirth) {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    
    return age;
}

function showLoading(show) {
    const spinner = document.getElementById('loading-spinner');
    if (show) {
        spinner.classList.add('active');
    } else {
        spinner.classList.remove('active');
    }
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    const icon = toast.querySelector('.toast-icon');
    const messageEl = toast.querySelector('.toast-message');
    
    // Set icon based on type
    const icons = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-circle',
        warning: 'fas fa-exclamation-triangle',
        info: 'fas fa-info-circle'
    };
    
    icon.className = `toast-icon ${icons[type] || icons.info}`;
    messageEl.textContent = message;
    
    // Set toast type class
    toast.className = `toast ${type}`;
    
    // Show toast
    toast.classList.add('show');
    
    // Hide after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Global functions for inline event handlers
window.editPatient = editPatient;
window.deletePatient = deletePatient;
window.editDoctor = editDoctor;
window.deleteDoctor = deleteDoctor;
window.deleteMapping = deleteMapping;
