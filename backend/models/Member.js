const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    maxlength: [50, 'First name cannot exceed 50 characters']
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
    maxlength: [50, 'Last name cannot exceed 50 characters']
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other']
  },
  dateOfBirth: {
    type: Date
  },
  idNumber: {
    type: String,
    trim: true,
    unique: true
  },
  phone: {
    type: String,
    trim: true
  },
  email: {
    type: String,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  address: {
    street: String,
    district: String,
    region: String,
    village: String
  },
  occupation: {
    type: String,
    trim: true
  },
  joinedDate: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  },
  photo: {
    type: String
  },
  totalSavings: {
    type: Number,
    default: 0,
    min: [0, 'Total savings cannot be negative']
  },
  totalLoans: {
    type: Number,
    default: 0,
    min: [0, 'Total loans cannot be negative']
  },
  outstandingLoans: {
    type: Number,
    default: 0,
    min: [0, 'Outstanding loans cannot be negative']
  },
  groups: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group'
  }],
  emergencyContact: {
    name: String,
    phone: String
  },
  registrationId: {
    type: String,
    unique: true,
    required: [true, 'Registration ID is required']
  }
}, {
  timestamps: true
});

// Generate registration ID before saving
memberSchema.pre('save', function(next) {
  if (!this.isNew) {
    return next();
  }
  
  // Generate a unique registration ID (e.g., MS-YYYYMMDD-XXXX)
  const now = new Date();
  const year = now.getFullYear().toString().slice(-2);
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const randomNum = Math.floor(1000 + Math.random() * 9000); // 4-digit random number
  
  this.registrationId = `MS-${year}${month}${day}-${randomNum}`;
  next();
});

module.exports = mongoose.model('Member', memberSchema);