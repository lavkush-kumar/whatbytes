#!/usr/bin/env python3
"""
Healthcare Management System Setup Script
This script helps set up the Django backend and provides instructions for the Node.js frontend.
"""

import os
import sys
import subprocess
import platform

def run_command(command, description):
    """Run a command and handle errors"""
    print(f"\n🔄 {description}...")
    try:
        result = subprocess.run(command, shell=True, check=True, capture_output=True, text=True)
        print(f"✅ {description} completed successfully")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ {description} failed: {e.stderr}")
        return False

def check_python_version():
    """Check if Python version is compatible"""
    version = sys.version_info
    if version.major < 3 or (version.major == 3 and version.minor < 8):
        print("❌ Python 3.8 or higher is required")
        return False
    print(f"✅ Python {version.major}.{version.minor}.{version.micro} detected")
    return True

def check_node_version():
    """Check if Node.js is installed"""
    try:
        result = subprocess.run("node --version", shell=True, capture_output=True, text=True)
        if result.returncode == 0:
            print(f"✅ Node.js {result.stdout.strip()} detected")
            return True
    except:
        pass
    print("❌ Node.js not found. Please install Node.js 16+ from https://nodejs.org/")
    return False

def setup_django_backend():
    """Set up Django backend"""
    print("\n" + "="*50)
    print("🏥 SETTING UP DJANGO BACKEND")
    print("="*50)
    
    # Check Python version
    if not check_python_version():
        return False
    
    # Create virtual environment
    if not run_command("python -m venv venv", "Creating virtual environment"):
        return False
    
    # Activate virtual environment and install requirements
    if platform.system() == "Windows":
        activate_cmd = "venv\\Scripts\\activate"
        pip_cmd = "venv\\Scripts\\pip"
    else:
        activate_cmd = "source venv/bin/activate"
        pip_cmd = "venv/bin/pip"
    
    # Install requirements
    if not run_command(f"{pip_cmd} install -r requirements.txt", "Installing Python dependencies"):
        return False
    
    # Create .env file if it doesn't exist
    if not os.path.exists('.env'):
        print("\n📝 Creating .env file...")
        with open('.env', 'w') as f:
            f.write("""SECRET_KEY=django-insecure-change-this-in-production
DEBUG=True
DB_NAME=healthcare_db
DB_USER=postgres
DB_PASSWORD=password
DB_HOST=localhost
DB_PORT=5432
""")
        print("✅ .env file created")
    
    # Run migrations
    if not run_command(f"{activate_cmd} && python manage.py makemigrations", "Creating Django migrations"):
        return False
    
    if not run_command(f"{activate_cmd} && python manage.py migrate", "Running Django migrations"):
        return False
    
    print("\n✅ Django backend setup completed!")
    print("\n📋 Next steps for Django backend:")
    print("1. Set up PostgreSQL database:")
    print("   - Create database: healthcare_db")
    print("   - Create user with password")
    print("   - Update .env file with your credentials")
    print("2. Start Django server:")
    print(f"   {activate_cmd}")
    print("   python manage.py runserver")
    print("3. Django API will be available at: http://localhost:8000")
    
    return True

def setup_nodejs_frontend():
    """Set up Node.js frontend"""
    print("\n" + "="*50)
    print("🌐 SETTING UP NODE.JS FRONTEND")
    print("="*50)
    
    # Check Node.js version
    if not check_node_version():
        return False
    
    # Navigate to frontend directory
    if not os.path.exists('frontend'):
        print("❌ Frontend directory not found")
        return False
    
    os.chdir('frontend')
    
    # Install dependencies
    if not run_command("npm install", "Installing Node.js dependencies"):
        return False
    
    # Create .env file if it doesn't exist
    if not os.path.exists('.env'):
        print("\n📝 Creating frontend .env file...")
        with open('.env', 'w') as f:
            f.write("""PORT=3000
MONGODB_URI=mongodb://localhost:27017/healthcare_frontend
SESSION_SECRET=your-session-secret-here
JWT_SECRET=your-jwt-secret-here
DJANGO_API_URL=http://localhost:8000/api
NODE_ENV=development
""")
        print("✅ Frontend .env file created")
    
    print("\n✅ Node.js frontend setup completed!")
    print("\n📋 Next steps for Node.js frontend:")
    print("1. Start MongoDB service")
    print("2. Start Node.js server:")
    print("   npm start")
    print("3. Frontend will be available at: http://localhost:3000")
    
    return True

def main():
    """Main setup function"""
    print("🏥 HEALTHCARE MANAGEMENT SYSTEM SETUP")
    print("="*50)
    print("This script will help you set up both the Django backend and Node.js frontend.")
    print("Make sure you have the following installed:")
    print("- Python 3.8+")
    print("- Node.js 16+")
    print("- PostgreSQL 12+")
    print("- MongoDB 4.4+")
    
    # Ask user what to set up
    print("\nWhat would you like to set up?")
    print("1. Django Backend only")
    print("2. Node.js Frontend only")
    print("3. Both (recommended)")
    
    choice = input("\nEnter your choice (1-3): ").strip()
    
    success = True
    
    if choice in ['1', '3']:
        success &= setup_django_backend()
    
    if choice in ['2', '3']:
        success &= setup_nodejs_frontend()
    
    if success:
        print("\n" + "="*50)
        print("🎉 SETUP COMPLETED SUCCESSFULLY!")
        print("="*50)
        print("\n📚 Documentation:")
        print("- Main README: README.md")
        print("- Frontend README: frontend/README.md")
        print("\n🚀 Quick Start:")
        print("1. Start PostgreSQL and MongoDB services")
        print("2. Start Django backend: python manage.py runserver")
        print("3. Start Node.js frontend: cd frontend && npm start")
        print("4. Open http://localhost:3000 in your browser")
        print("\n💡 Tips:")
        print("- Check the README files for detailed setup instructions")
        print("- Update .env files with your actual database credentials")
        print("- Create a superuser for Django admin: python manage.py createsuperuser")
    else:
        print("\n❌ Setup encountered some issues. Please check the error messages above.")
        sys.exit(1)

if __name__ == "__main__":
    main()
