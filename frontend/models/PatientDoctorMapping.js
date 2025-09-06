const mongoose = require('mongoose');

const patientDoctorMappingSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true
  },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true
  },
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedDate: {
    type: Date,
    default: Date.now
  },
  notes: {
    type: String,
    maxlength: 1000
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'completed'],
    default: 'active'
  },
  appointmentHistory: [{
    date: Date,
    notes: String,
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled', 'no-show']
    }
  }],
  lastAppointment: Date,
  nextAppointment: Date
}, {
  timestamps: true
});

// Compound index to ensure unique patient-doctor pairs
patientDoctorMappingSchema.index({ patientId: 1, doctorId: 1 }, { unique: true });

// Virtual for patient details
patientDoctorMappingSchema.virtual('patient', {
  ref: 'Patient',
  localField: 'patientId',
  foreignField: '_id',
  justOne: true
});

// Virtual for doctor details
patientDoctorMappingSchema.virtual('doctor', {
  ref: 'Doctor',
  localField: 'doctorId',
  foreignField: '_id',
  justOne: true
});

// Ensure virtual fields are populated
patientDoctorMappingSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('PatientDoctorMapping', patientDoctorMappingSchema);
