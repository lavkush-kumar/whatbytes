#!/bin/bash

echo "🏥 Healthcare Management System - Linux/macOS Launcher"
echo "====================================================="

echo ""
echo "Starting Django Backend..."
gnome-terminal -- bash -c "source venv/bin/activate && python manage.py runserver; exec bash" 2>/dev/null || \
xterm -e "source venv/bin/activate && python manage.py runserver" 2>/dev/null || \
osascript -e 'tell app "Terminal" to do script "cd '$(pwd)' && source venv/bin/activate && python manage.py runserver"' 2>/dev/null &

sleep 3

echo ""
echo "Starting Node.js Frontend..."
gnome-terminal -- bash -c "cd frontend && npm start; exec bash" 2>/dev/null || \
xterm -e "cd frontend && npm start" 2>/dev/null || \
osascript -e 'tell app "Terminal" to do script "cd '$(pwd)'/frontend && npm start"' 2>/dev/null &

echo ""
echo "✅ Both services are starting..."
echo ""
echo "🌐 Frontend: http://localhost:3000"
echo "🔧 Backend API: http://localhost:8000"
echo ""
echo "Press Ctrl+C to stop all services"
echo ""

# Function to cleanup background processes
cleanup() {
    echo ""
    echo "🛑 Stopping services..."
    pkill -f "python manage.py runserver"
    pkill -f "npm start"
    echo "✅ Services stopped"
    exit 0
}

# Set trap to cleanup on script exit
trap cleanup SIGINT SIGTERM

# Wait for user to stop
while true; do
    sleep 1
done
