const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticateToken } = require('./auth');
const PatientDoctorMapping = require('../models/PatientDoctorMapping');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// Get all patient-doctor mappings
router.get('/', async (req, res) => {
  try {
    const mappings = await PatientDoctorMapping.find({ assignedBy: req.user.userId })
      .populate('patientId', 'firstName lastName email phoneNumber')
      .populate('doctorId', 'firstName lastName specialty email phoneNumber')
      .sort({ assignedDate: -1 });

    res.json({
      mappings: mappings.map(mapping => ({
        ...mapping.toObject(),
        patient: mapping.patientId,
        doctor: mapping.doctorId
      }))
    });
  } catch (error) {
    console.error('Get mappings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get a specific mapping
router.get('/:id', async (req, res) => {
  try {
    const mapping = await PatientDoctorMapping.findOne({
      _id: req.params.id,
      assignedBy: req.user.userId
    })
      .populate('patientId')
      .populate('doctorId');

    if (!mapping) {
      return res.status(404).json({ error: 'Mapping not found' });
    }

    res.json({
      mapping: {
        ...mapping.toObject(),
        patient: mapping.patientId,
        doctor: mapping.doctorId
      }
    });
  } catch (error) {
    console.error('Get mapping error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create a new patient-doctor mapping
router.post('/', [
  body('patientId').isMongoId().withMessage('Valid patient ID required'),
  body('doctorId').isMongoId().withMessage('Valid doctor ID required'),
  body('notes').optional().isLength({ max: 1000 }).withMessage('Notes must be less than 1000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { patientId, doctorId, notes } = req.body;

    // Verify patient exists and belongs to user
    const patient = await Patient.findOne({
      _id: patientId,
      userId: req.user.userId
    });

    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    // Verify doctor exists
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    // Check if mapping already exists
    const existingMapping = await PatientDoctorMapping.findOne({
      patientId,
      doctorId
    });

    if (existingMapping) {
      return res.status(400).json({ error: 'Patient is already assigned to this doctor' });
    }

    // Create new mapping
    const mapping = new PatientDoctorMapping({
      patientId,
      doctorId,
      assignedBy: req.user.userId,
      notes
    });

    await mapping.save();

    // Populate the mapping with patient and doctor details
    await mapping.populate('patientId', 'firstName lastName email phoneNumber');
    await mapping.populate('doctorId', 'firstName lastName specialty email phoneNumber');

    res.status(201).json({
      message: 'Patient assigned to doctor successfully',
      mapping: {
        ...mapping.toObject(),
        patient: mapping.patientId,
        doctor: mapping.doctorId
      }
    });
  } catch (error) {
    console.error('Create mapping error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update a mapping
router.put('/:id', [
  body('notes').optional().isLength({ max: 1000 }).withMessage('Notes must be less than 1000 characters'),
  body('status').optional().isIn(['active', 'inactive', 'completed']).withMessage('Invalid status')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const mapping = await PatientDoctorMapping.findOne({
      _id: req.params.id,
      assignedBy: req.user.userId
    });

    if (!mapping) {
      return res.status(404).json({ error: 'Mapping not found' });
    }

    // Update mapping data
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        mapping[key] = req.body[key];
      }
    });

    await mapping.save();

    // Populate the mapping with patient and doctor details
    await mapping.populate('patientId', 'firstName lastName email phoneNumber');
    await mapping.populate('doctorId', 'firstName lastName specialty email phoneNumber');

    res.json({
      message: 'Mapping updated successfully',
      mapping: {
        ...mapping.toObject(),
        patient: mapping.patientId,
        doctor: mapping.doctorId
      }
    });
  } catch (error) {
    console.error('Update mapping error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete a mapping
router.delete('/:id', async (req, res) => {
  try {
    const mapping = await PatientDoctorMapping.findOneAndDelete({
      _id: req.params.id,
      assignedBy: req.user.userId
    });

    if (!mapping) {
      return res.status(404).json({ error: 'Mapping not found' });
    }

    res.json({ message: 'Patient-doctor assignment removed successfully' });
  } catch (error) {
    console.error('Delete mapping error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all doctors assigned to a specific patient
router.get('/patient/:patientId', async (req, res) => {
  try {
    // Verify patient exists and belongs to user
    const patient = await Patient.findOne({
      _id: req.params.patientId,
      userId: req.user.userId
    });

    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    const mappings = await PatientDoctorMapping.find({
      patientId: req.params.patientId,
      assignedBy: req.user.userId,
      status: 'active'
    })
      .populate('doctorId', 'firstName lastName specialty email phoneNumber consultationFee rating')
      .sort({ assignedDate: -1 });

    res.json({
      patient: {
        id: patient._id,
        name: `${patient.firstName} ${patient.lastName}`,
        email: patient.email,
        phoneNumber: patient.phoneNumber
      },
      doctors: mappings.map(mapping => ({
        ...mapping.toObject(),
        doctor: mapping.doctorId,
        assignedDate: mapping.assignedDate,
        notes: mapping.notes
      }))
    });
  } catch (error) {
    console.error('Get patient doctors error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all patients assigned to a specific doctor
router.get('/doctor/:doctorId', async (req, res) => {
  try {
    // Verify doctor exists
    const doctor = await Doctor.findById(req.params.doctorId);
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    const mappings = await PatientDoctorMapping.find({
      doctorId: req.params.doctorId,
      assignedBy: req.user.userId,
      status: 'active'
    })
      .populate('patientId', 'firstName lastName email phoneNumber dateOfBirth')
      .sort({ assignedDate: -1 });

    res.json({
      doctor: {
        id: doctor._id,
        name: `Dr. ${doctor.firstName} ${doctor.lastName}`,
        specialty: doctor.specialty,
        email: doctor.email,
        phoneNumber: doctor.phoneNumber
      },
      patients: mappings.map(mapping => ({
        ...mapping.toObject(),
        patient: mapping.patientId,
        assignedDate: mapping.assignedDate,
        notes: mapping.notes
      }))
    });
  } catch (error) {
    console.error('Get doctor patients error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add appointment to mapping
router.post('/:id/appointment', [
  body('date').isISO8601().withMessage('Valid appointment date required'),
  body('notes').optional().isLength({ max: 500 }).withMessage('Notes must be less than 500 characters'),
  body('status').isIn(['scheduled', 'completed', 'cancelled', 'no-show']).withMessage('Invalid appointment status')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const mapping = await PatientDoctorMapping.findOne({
      _id: req.params.id,
      assignedBy: req.user.userId
    });

    if (!mapping) {
      return res.status(404).json({ error: 'Mapping not found' });
    }

    const { date, notes, status } = req.body;

    mapping.appointmentHistory.push({
      date: new Date(date),
      notes,
      status
    });

    // Update last appointment date
    mapping.lastAppointment = new Date(date);

    await mapping.save();

    res.json({
      message: 'Appointment added successfully',
      mapping: mapping.toObject()
    });
  } catch (error) {
    console.error('Add appointment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
