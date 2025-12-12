const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  groupId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group',
    required: [true, 'Group ID is required']
  },
  memberId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Member',
    required: [true, 'Member ID is required']
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  type: {
    type: String,
    enum: ['deposit', 'withdrawal', 'loan_disbursement', 'loan_repayment', 'fine', 'interest', 'fee'],
    required: [true, 'Transaction type is required']
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0, 'Amount cannot be negative']
  },
  description: {
    type: String,
    trim: true
  },
  referenceNumber: {
    type: String,
    unique: true,
    required: [true, 'Reference number is required']
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'mobile_money', 'nfc_card', 'qr_code', 'bank_transfer']
  },
  transactionDate: {
    type: Date,
    default: Date.now
  },
  confirmed: {
    type: Boolean,
    default: false
  },
  confirmedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  confirmedAt: {
    type: Date
  },
  metadata: {
    mobileMoneyTransactionId: String,
    qrCodeData: String,
    nfcCardId: String
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'failed'],
    default: 'pending'
  }
}, {
  timestamps: true
});

// Generate reference number before saving
transactionSchema.pre('save', function(next) {
  if (!this.isNew || this.referenceNumber) {
    return next();
  }
  
  // Generate a unique reference number (e.g., TRX-YYYYMMDD-XXXX)
  const now = new Date();
  const year = now.getFullYear().toString().slice(-2);
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const randomNum = Math.floor(1000 + Math.random() * 9000); // 4-digit random number
  
  this.referenceNumber = `TRX-${year}${month}${day}-${randomNum}`;
  next();
});

// Index for better query performance
transactionSchema.index({ groupId: 1, transactionDate: -1 });
transactionSchema.index({ memberId: 1, transactionDate: -1 });
transactionSchema.index({ transactionDate: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);