# Healthcare Management System - Frontend

Modern, responsive frontend for the Healthcare Management System built with Node.js, Express.js, and MongoDB.

## 🚀 Features

- **Modern UI/UX**: Clean, professional interface with responsive design
- **Real-time Updates**: Live data updates and notifications
- **Authentication**: Secure JWT-based authentication system
- **Patient Management**: Complete CRUD operations for patient records
- **Doctor Management**: Comprehensive doctor profile management
- **Assignment System**: Patient-doctor assignment and tracking
- **Dashboard**: Real-time statistics and activity monitoring
- **Search & Filter**: Advanced search and filtering capabilities
- **Mobile Responsive**: Optimized for all device sizes

## 🛠️ Technology Stack

- **Backend**: Node.js with Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT tokens with bcrypt password hashing
- **Frontend**: Vanilla JavaScript with modern ES6+ features
- **Styling**: Custom CSS with CSS Grid and Flexbox
- **Icons**: Font Awesome
- **Fonts**: Inter (Google Fonts)

## 📋 Prerequisites

- Node.js 16.0 or higher
- MongoDB 4.4 or higher
- npm or yarn package manager

## 🚀 Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

3. **Start MongoDB**
   ```bash
   # Make sure MongoDB is running
   mongod
   ```

4. **Start the development server**
   ```bash
   npm start
   # For development with auto-reload
   npm run dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:3000`

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the frontend directory:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/healthcare_frontend
SESSION_SECRET=your-session-secret-here
JWT_SECRET=your-jwt-secret-here
DJANGO_API_URL=http://localhost:8000/api
NODE_ENV=development
```

### MongoDB Connection

The application connects to MongoDB using the `MONGODB_URI` environment variable. Make sure MongoDB is running and accessible.

## 📁 Project Structure

```
frontend/
├── models/                 # MongoDB data models
│   ├── User.js            # User model
│   ├── Patient.js         # Patient model
│   ├── Doctor.js          # Doctor model
│   └── PatientDoctorMapping.js  # Assignment model
├── routes/                 # Express.js routes
│   ├── auth.js            # Authentication routes
│   ├── patients.js        # Patient management routes
│   ├── doctors.js         # Doctor management routes
│   └── mappings.js        # Assignment routes
├── public/                 # Static files
│   ├── index.html         # Main HTML file
│   ├── styles.css         # CSS styles
│   └── script.js          # Frontend JavaScript
├── server.js              # Express server entry point
├── package.json           # Dependencies and scripts
├── webpack.config.js      # Webpack configuration
└── README.md             # This file
```

## 🎨 UI Components

### Navigation
- Responsive navigation bar with mobile menu
- User profile display
- Logout functionality

### Dashboard
- Statistics cards showing key metrics
- Recent activity feed
- Quick access to all features

### Data Tables
- Sortable and searchable tables
- Action buttons for CRUD operations
- Responsive design for mobile devices

### Modals
- Patient add/edit modal
- Doctor add/edit modal
- Assignment creation modal
- Confirmation dialogs

### Forms
- Comprehensive form validation
- Real-time error feedback
- User-friendly input fields

## 🔐 Authentication

The frontend implements JWT-based authentication:

1. **Registration**: Users can create new accounts
2. **Login**: Secure login with email and password
3. **Token Management**: Automatic token storage and refresh
4. **Protected Routes**: All data operations require authentication
5. **Session Management**: Persistent login sessions

## 📊 Data Management

### Patient Management
- Add new patients with comprehensive information
- Edit existing patient records
- Delete patient records
- Search and filter patients
- View patient details and medical history

### Doctor Management
- Add new doctors with specialty information
- Edit doctor profiles and availability
- Delete doctor records
- Filter doctors by specialty
- Search doctors by name or specialty

### Assignment Management
- Assign doctors to patients
- Track assignment history
- Remove assignments
- View patient-doctor relationships

## 🔍 Search and Filtering

### Patient Search
- Search by name, email, or phone number
- Real-time search results
- Case-insensitive matching

### Doctor Search
- Search by name or specialty
- Filter by specialty category
- Availability filtering

## 📱 Responsive Design

The application is fully responsive and optimized for:
- Desktop computers (1200px+)
- Tablets (768px - 1199px)
- Mobile phones (320px - 767px)

## 🎯 Key Features

### Real-time Updates
- Live dashboard statistics
- Automatic data refresh
- Real-time notifications

### User Experience
- Intuitive navigation
- Loading indicators
- Toast notifications
- Confirmation dialogs
- Error handling

### Data Validation
- Client-side form validation
- Server-side data validation
- Input sanitization
- Error feedback

## 🧪 Testing

### Manual Testing
1. Test all CRUD operations
2. Verify authentication flow
3. Test responsive design
4. Validate form inputs
5. Check error handling

### Automated Testing
```bash
# Run tests (if implemented)
npm test
```

## 🚀 Deployment

### Production Build
```bash
npm run build
```

### Environment Setup
1. Set `NODE_ENV=production`
2. Configure production MongoDB
3. Set secure JWT secrets
4. Configure CORS for production domain

### Process Management
Use PM2 for production process management:
```bash
npm install -g pm2
pm2 start server.js --name healthcare-frontend
```

## 🔧 Development

### Code Structure
- Modular JavaScript with ES6+ features
- Separation of concerns
- Reusable functions and components
- Clean, readable code

### Best Practices
- Consistent naming conventions
- Proper error handling
- Input validation
- Security considerations
- Performance optimization

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check connection string in .env
   - Verify database permissions

2. **Authentication Issues**
   - Check JWT secret configuration
   - Verify token storage
   - Clear browser storage if needed

3. **CORS Errors**
   - Check CORS configuration
   - Verify API endpoints
   - Check network connectivity

4. **Build Errors**
   - Clear node_modules and reinstall
   - Check Node.js version compatibility
   - Verify all dependencies

## 📈 Performance

### Optimization Features
- Lazy loading of data
- Efficient DOM manipulation
- Minimal API calls
- Responsive images
- CSS optimization

### Monitoring
- Console error logging
- Network request monitoring
- Performance metrics
- User interaction tracking

## 🔮 Future Enhancements

- [ ] Real-time notifications
- [ ] Advanced search filters
- [ ] Data export functionality
- [ ] Offline support
- [ ] Progressive Web App features
- [ ] Advanced analytics
- [ ] Multi-language support
- [ ] Dark mode theme

## 📄 License

This project is part of the Healthcare Management System and follows the same MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the troubleshooting section

---

**Note**: This frontend is designed to work with the Django backend. Make sure both services are running for full functionality.
