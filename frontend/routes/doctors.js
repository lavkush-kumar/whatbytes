const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticateToken } = require('./auth');
const Doctor = require('../models/Doctor');
const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// Get all doctors
router.get('/', async (req, res) => {
  try {
    const { specialty, search, available } = req.query;
    let query = { status: 'active' };

    // Filter by specialty
    if (specialty && specialty !== 'all') {
      query.specialty = specialty;
    }

    // Filter by availability
    if (available === 'true') {
      query.isAvailable = true;
    }

    // Search functionality
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { specialty: { $regex: search, $options: 'i' } }
      ];
    }

    const doctors = await Doctor.find(query)
      .sort({ rating: -1, yearsOfExperience: -1 })
      .lean();

    res.json({
      doctors: doctors.map(doctor => ({
        ...doctor,
        fullName: `Dr. ${doctor.firstName} ${doctor.lastName}`
      }))
    });
  } catch (error) {
    console.error('Get doctors error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get a specific doctor
router.get('/:id', async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    res.json({
      doctor: {
        ...doctor.toObject(),
        fullName: doctor.fullName
      }
    });
  } catch (error) {
    console.error('Get doctor error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create a new doctor
router.post('/', [
  body('firstName').trim().isLength({ min: 2 }).withMessage('First name must be at least 2 characters'),
  body('lastName').trim().isLength({ min: 2 }).withMessage('Last name must be at least 2 characters'),
  body('specialty').isIn([
    'CARDIOLOGY', 'DERMATOLOGY', 'ENDOCRINOLOGY', 'GASTROENTEROLOGY',
    'NEUROLOGY', 'ONCOLOGY', 'ORTHOPEDICS', 'PEDIATRICS', 'PSYCHIATRY',
    'RADIOLOGY', 'SURGERY', 'UROLOGY', 'OTHER'
  ]).withMessage('Valid specialty required'),
  body('licenseNumber').trim().isLength({ min: 5 }).withMessage('License number required'),
  body('phoneNumber').isMobilePhone().withMessage('Valid phone number required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('yearsOfExperience').isInt({ min: 0 }).withMessage('Years of experience must be a positive number'),
  body('consultationFee').isFloat({ min: 0 }).withMessage('Consultation fee must be a positive number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Check if license number already exists
    const existingDoctor = await Doctor.findOne({ licenseNumber: req.body.licenseNumber });
    if (existingDoctor) {
      return res.status(400).json({ error: 'Doctor with this license number already exists' });
    }

    const doctorData = {
      ...req.body,
      userId: req.user.userId
    };

    const doctor = new Doctor(doctorData);
    await doctor.save();

    res.status(201).json({
      message: 'Doctor created successfully',
      doctor: {
        ...doctor.toObject(),
        fullName: doctor.fullName
      }
    });
  } catch (error) {
    console.error('Create doctor error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update a doctor
router.put('/:id', [
  body('firstName').optional().trim().isLength({ min: 2 }).withMessage('First name must be at least 2 characters'),
  body('lastName').optional().trim().isLength({ min: 2 }).withMessage('Last name must be at least 2 characters'),
  body('specialty').optional().isIn([
    'CARDIOLOGY', 'DERMATOLOGY', 'ENDOCRINOLOGY', 'GASTROENTEROLOGY',
    'NEUROLOGY', 'ONCOLOGY', 'ORTHOPEDICS', 'PEDIATRICS', 'PSYCHIATRY',
    'RADIOLOGY', 'SURGERY', 'UROLOGY', 'OTHER'
  ]).withMessage('Valid specialty required'),
  body('phoneNumber').optional().isMobilePhone().withMessage('Valid phone number required'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Valid email required'),
  body('yearsOfExperience').optional().isInt({ min: 0 }).withMessage('Years of experience must be a positive number'),
  body('consultationFee').optional().isFloat({ min: 0 }).withMessage('Consultation fee must be a positive number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    // Check if license number is being changed and if it already exists
    if (req.body.licenseNumber && req.body.licenseNumber !== doctor.licenseNumber) {
      const existingDoctor = await Doctor.findOne({ 
        licenseNumber: req.body.licenseNumber,
        _id: { $ne: doctor._id }
      });
      if (existingDoctor) {
        return res.status(400).json({ error: 'Doctor with this license number already exists' });
      }
    }

    // Update doctor data
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        doctor[key] = req.body[key];
      }
    });

    await doctor.save();

    res.json({
      message: 'Doctor updated successfully',
      doctor: {
        ...doctor.toObject(),
        fullName: doctor.fullName
      }
    });
  } catch (error) {
    console.error('Update doctor error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete a doctor
router.delete('/:id', async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndDelete(req.params.id);

    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    res.json({ message: 'Doctor deleted successfully' });
  } catch (error) {
    console.error('Delete doctor error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get doctors by specialty
router.get('/specialty/:specialty', async (req, res) => {
  try {
    const doctors = await Doctor.find({
      specialty: req.params.specialty.toUpperCase(),
      status: 'active'
    }).sort({ rating: -1, yearsOfExperience: -1 });

    res.json({
      doctors: doctors.map(doctor => ({
        ...doctor.toObject(),
        fullName: doctor.fullName
      }))
    });
  } catch (error) {
    console.error('Get doctors by specialty error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update doctor availability
router.put('/:id/availability', [
  body('isAvailable').isBoolean().withMessage('Availability status must be boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    doctor.isAvailable = req.body.isAvailable;
    await doctor.save();

    res.json({
      message: 'Doctor availability updated successfully',
      doctor: {
        ...doctor.toObject(),
        fullName: doctor.fullName
      }
    });
  } catch (error) {
    console.error('Update doctor availability error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
