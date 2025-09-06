const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticateToken } = require('./auth');
const Patient = require('../models/Patient');
const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// Get all patients for the authenticated user
router.get('/', async (req, res) => {
  try {
    const patients = await Patient.find({ userId: req.user.userId })
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      patients: patients.map(patient => ({
        ...patient,
        fullName: `${patient.firstName} ${patient.lastName}`,
        age: calculateAge(patient.dateOfBirth)
      }))
    });
  } catch (error) {
    console.error('Get patients error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get a specific patient
router.get('/:id', async (req, res) => {
  try {
    const patient = await Patient.findOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    res.json({
      patient: {
        ...patient.toObject(),
        fullName: patient.fullName,
        age: patient.age
      }
    });
  } catch (error) {
    console.error('Get patient error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create a new patient
router.post('/', [
  body('firstName').trim().isLength({ min: 2 }).withMessage('First name must be at least 2 characters'),
  body('lastName').trim().isLength({ min: 2 }).withMessage('Last name must be at least 2 characters'),
  body('dateOfBirth').isISO8601().withMessage('Valid date of birth required'),
  body('gender').isIn(['M', 'F', 'O']).withMessage('Gender must be M, F, or O'),
  body('phoneNumber').isMobilePhone().withMessage('Valid phone number required'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Valid email required'),
  body('emergencyContact.name').trim().isLength({ min: 2 }).withMessage('Emergency contact name required'),
  body('emergencyContact.phone').isMobilePhone().withMessage('Valid emergency contact phone required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const patientData = {
      ...req.body,
      userId: req.user.userId
    };

    const patient = new Patient(patientData);
    await patient.save();

    res.status(201).json({
      message: 'Patient created successfully',
      patient: {
        ...patient.toObject(),
        fullName: patient.fullName,
        age: patient.age
      }
    });
  } catch (error) {
    console.error('Create patient error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update a patient
router.put('/:id', [
  body('firstName').optional().trim().isLength({ min: 2 }).withMessage('First name must be at least 2 characters'),
  body('lastName').optional().trim().isLength({ min: 2 }).withMessage('Last name must be at least 2 characters'),
  body('dateOfBirth').optional().isISO8601().withMessage('Valid date of birth required'),
  body('gender').optional().isIn(['M', 'F', 'O']).withMessage('Gender must be M, F, or O'),
  body('phoneNumber').optional().isMobilePhone().withMessage('Valid phone number required'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Valid email required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const patient = await Patient.findOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    // Update patient data
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        patient[key] = req.body[key];
      }
    });

    await patient.save();

    res.json({
      message: 'Patient updated successfully',
      patient: {
        ...patient.toObject(),
        fullName: patient.fullName,
        age: patient.age
      }
    });
  } catch (error) {
    console.error('Update patient error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete a patient
router.delete('/:id', async (req, res) => {
  try {
    const patient = await Patient.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userId
    });

    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    res.json({ message: 'Patient deleted successfully' });
  } catch (error) {
    console.error('Delete patient error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Search patients
router.get('/search/:query', async (req, res) => {
  try {
    const query = req.params.query;
    const patients = await Patient.find({
      userId: req.user.userId,
      $or: [
        { firstName: { $regex: query, $options: 'i' } },
        { lastName: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
        { phoneNumber: { $regex: query, $options: 'i' } }
      ]
    }).sort({ createdAt: -1 });

    res.json({
      patients: patients.map(patient => ({
        ...patient.toObject(),
        fullName: patient.fullName,
        age: patient.age
      }))
    });
  } catch (error) {
    console.error('Search patients error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Helper function to calculate age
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

module.exports = router;
