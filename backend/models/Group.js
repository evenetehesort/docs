const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Group name is required'],
    trim: true,
    maxlength: [100, 'Group name cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  region: {
    type: String,
    enum: ['SAVA', 'Analanjirofo', 'Atsinanana'],
    required: [true, 'Region is required']
  },
  district: {
    type: String,
    required: [true, 'District is required'],
    trim: true
  },
  village: {
    type: String,
    required: [true, 'Village is required'],
    trim: true
  },
  treasurer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Treasurer is required']
  },
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Member'
  }],
  totalSavings: {
    type: Number,
    default: 0,
    min: [0, 'Total savings cannot be negative']
  },
  totalLoansOutstanding: {
    type: Number,
    default: 0,
    min: [0, 'Loan amount cannot be negative']
  },
  meetingDay: {
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  },
  meetingTime: {
    type: String,
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter a valid time (HH:MM)']
  },
  meetingLocation: {
    type: String,
    trim: true
  },
  registrationDate: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  },
  savingsTarget: {
    type: Number,
    default: 0,
    min: [0, 'Savings target cannot be negative']
  },
  loanInterestRate: {
    type: Number,
    default: 10, // Percentage
    min: [0, 'Interest rate cannot be negative'],
    max: [100, 'Interest rate cannot exceed 100%']
  },
  maxLoanAmount: {
    type: Number,
    default: 50000, // Amount in local currency
    min: [0, 'Maximum loan amount cannot be negative']
  },
  logo: {
    type: String
  },
  documents: [{
    name: String,
    url: String,
    uploadedAt: Date
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Group', groupSchema);