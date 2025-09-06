# Healthcare Management System

A comprehensive full-stack healthcare management application built with Django REST Framework (backend) and Node.js with MongoDB (frontend). This system allows healthcare providers to manage patients, doctors, and their assignments efficiently.

## 🏗️ Architecture

### Backend (Django + PostgreSQL)
- **Framework**: Django 4.2.7 with Django REST Framework
- **Database**: PostgreSQL
- **Authentication**: JWT with djangorestframework-simplejwt
- **API**: RESTful APIs with comprehensive CRUD operations

### Frontend (Node.js + MongoDB)
- **Runtime**: Node.js with Express.js
- **Database**: MongoDB
- **Authentication**: JWT-based authentication
- **UI**: Modern responsive web interface

## 🚀 Features

### Authentication & Security
- User registration and login
- JWT token-based authentication
- Password hashing with bcrypt
- Session management
- CORS protection

### Patient Management
- Add, edit, delete patient records
- Search and filter patients
- Comprehensive patient information including:
  - Personal details (name, DOB, gender, contact info)
  - Medical history and allergies
  - Emergency contact information
  - Insurance details

### Doctor Management
- Add, edit, delete doctor profiles
- Specialty-based categorization
- Experience tracking
- Availability management
- Consultation fee management

### Patient-Doctor Assignments
- Assign doctors to patients
- Track assignment history
- Appointment scheduling
- Assignment status management

### Dashboard
- Real-time statistics
- Recent activity feed
- Quick access to all features

## 📋 Prerequisites

- Python 3.8+
- Node.js 16+
- PostgreSQL 12+
- MongoDB 4.4+

## 🛠️ Installation & Setup

### Backend Setup (Django)

1. **Navigate to the project root directory**
   ```bash
   cd /path/to/healthcare-system
   ```

2. **Create and activate virtual environment**
   ```bash
   python -m venv venv
   # On Windows
   venv\Scripts\activate
   # On macOS/Linux
   source venv/bin/activate
   ```

3. **Install Python dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables**
   ```bash
   cp env.example .env
   # Edit .env with your database credentials
   ```

5. **Set up PostgreSQL database**
   ```sql
   CREATE DATABASE healthcare_db;
   CREATE USER healthcare_user WITH PASSWORD 'your_password';
   GRANT ALL PRIVILEGES ON DATABASE healthcare_db TO healthcare_user;
   ```

6. **Run database migrations**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

7. **Create superuser (optional)**
   ```bash
   python manage.py createsuperuser
   ```

8. **Start Django development server**
   ```bash
   python manage.py runserver
   ```

The Django API will be available at `http://localhost:8000`

### Frontend Setup (Node.js)

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install Node.js dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

4. **Start MongoDB service**
   ```bash
   # Make sure MongoDB is running on your system
   mongod
   ```

5. **Start the Node.js server**
   ```bash
   npm start
   # For development with auto-reload
   npm run dev
   ```

The frontend will be available at `http://localhost:3000`

## 🔧 Configuration

### Backend Environment Variables (.env)
```env
SECRET_KEY=your-secret-key-here
DEBUG=True
DB_NAME=healthcare_db
DB_USER=postgres
DB_PASSWORD=your-password
DB_HOST=localhost
DB_PORT=5432
```

### Frontend Environment Variables (.env)
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/healthcare_frontend
SESSION_SECRET=your-session-secret-here
JWT_SECRET=your-jwt-secret-here
DJANGO_API_URL=http://localhost:8000/api
NODE_ENV=development
```

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/register/` - Register a new user
- `POST /api/auth/login/` - Login user
- `GET /api/auth/profile/` - Get user profile

### Patient Endpoints
- `GET /api/patients/` - Get all patients
- `POST /api/patients/` - Create new patient
- `GET /api/patients/{id}/` - Get specific patient
- `PUT /api/patients/{id}/` - Update patient
- `DELETE /api/patients/{id}/` - Delete patient

### Doctor Endpoints
- `GET /api/doctors/` - Get all doctors
- `POST /api/doctors/` - Create new doctor
- `GET /api/doctors/{id}/` - Get specific doctor
- `PUT /api/doctors/{id}/` - Update doctor
- `DELETE /api/doctors/{id}/` - Delete doctor

### Mapping Endpoints
- `GET /api/mappings/` - Get all assignments
- `POST /api/mappings/` - Create new assignment
- `GET /api/mappings/{id}/` - Get specific assignment
- `DELETE /api/mappings/{id}/` - Delete assignment
- `GET /api/mappings/patient/{patient_id}/` - Get doctors for patient

## 🧪 Testing

### Backend Testing
```bash
# Run Django tests
python manage.py test

# Run specific app tests
python manage.py test authentication
python manage.py test patients
python manage.py test doctors
python manage.py test mappings
```

### Frontend Testing
```bash
# Run frontend tests (if implemented)
npm test
```

## 🚀 Deployment

### Backend Deployment
1. Set `DEBUG=False` in production
2. Configure production database
3. Set up static file serving
4. Use a production WSGI server (Gunicorn)
5. Set up reverse proxy (Nginx)

### Frontend Deployment
1. Build the application: `npm run build`
2. Serve static files
3. Configure environment variables
4. Set up process manager (PM2)

## 📁 Project Structure

```
healthcare-system/
├── healthcare_backend/          # Django project
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
├── authentication/              # User management
├── patients/                    # Patient management
├── doctors/                     # Doctor management
├── mappings/                    # Patient-Doctor assignments
├── frontend/                    # Node.js frontend
│   ├── models/                  # MongoDB models
│   ├── routes/                  # API routes
│   ├── public/                  # Static files
│   └── server.js               # Express server
├── requirements.txt            # Python dependencies
└── README.md
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team

## 🔮 Future Enhancements

- [ ] Appointment scheduling system
- [ ] Medical records management
- [ ] Prescription management
- [ ] Billing and payment integration
- [ ] Mobile application
- [ ] Advanced reporting and analytics
- [ ] Multi-tenant support
- [ ] Real-time notifications
- [ ] Integration with external healthcare systems

## 🏥 Use Cases

This healthcare management system is suitable for:
- Private medical practices
- Small to medium healthcare clinics
- Medical group practices
- Healthcare administrators
- Medical professionals managing patient care

---

**Note**: This is a demonstration project. For production use, ensure proper security measures, data encryption, and compliance with healthcare regulations (HIPAA, etc.).
