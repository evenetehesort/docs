const express = require('express');
const Transaction = require('../models/Transaction');
const Group = require('../models/Group');
const Member = require('../models/Member');
const User = require('../models/User');
const { auth, authorizeRoles } = require('../middleware/auth');
const router = express.Router();

// @route   POST api/transactions
// @desc    Create a new transaction
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { groupId, memberId, type, amount, description, paymentMethod, metadata } = req.body;

    // Validate required fields
    if (!groupId || !memberId || !type || !amount) {
      return res.status(400).json({ error: 'Group ID, Member ID, Type, and Amount are required' });
    }

    // Validate transaction type
    const validTypes = ['deposit', 'withdrawal', 'loan_disbursement', 'loan_repayment', 'fine', 'interest', 'fee'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ error: 'Invalid transaction type' });
    }

    // Validate amount
    if (amount <= 0) {
      return res.status(400).json({ error: 'Amount must be greater than zero' });
    }

    // Check if group and member exist
    const [group, member] = await Promise.all([
      Group.findById(groupId),
      Member.findById(memberId)
    ]);

    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    if (!member) {
      return res.status(404).json({ error: 'Member not found' });
    }

    // Authorization check - only admin, field officer, or group treasurer can create transactions
    if (req.user.role !== 'admin' && 
        req.user.role !== 'field_officer' && 
        group.treasurer.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Check if member belongs to the group
    if (!group.members.includes(memberId)) {
      return res.status(400).json({ error: 'Member does not belong to this group' });
    }

    // Create transaction
    const transaction = new Transaction({
      groupId,
      memberId,
      userId: req.user.id,
      type,
      amount,
      description,
      paymentMethod,
      metadata
    });

    await transaction.save();

    // Update group totals based on transaction type
    switch (type) {
      case 'deposit':
        group.totalSavings += amount;
        break;
      case 'withdrawal':
        group.totalSavings -= amount;
        break;
      case 'loan_disbursement':
        group.totalLoansOutstanding += amount;
        break;
      case 'loan_repayment':
        group.totalLoansOutstanding -= amount;
        break;
    }
    await group.save();

    // Update member totals
    switch (type) {
      case 'deposit':
        member.totalSavings += amount;
        break;
      case 'withdrawal':
        member.totalSavings -= amount;
        break;
      case 'loan_disbursement':
        member.totalLoans += amount;
        member.outstandingLoans += amount;
        break;
      case 'loan_repayment':
        member.outstandingLoans -= amount;
        break;
    }
    await member.save();

    // Populate the transaction for response
    const populatedTransaction = await Transaction.findById(transaction._id)
      .populate('groupId', 'name')
      .populate('memberId', 'firstName lastName registrationId')
      .populate('userId', 'firstName lastName');

    res.status(201).json({ 
      msg: 'Transaction created successfully', 
      transaction: populatedTransaction 
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET api/transactions
// @desc    Get all transactions (with optional filtering)
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { 
      groupId, 
      memberId, 
      type, 
      startDate, 
      endDate, 
      status,
      page = 1,
      limit = 10 
    } = req.query;

    let filter = {};

    if (groupId) filter.groupId = groupId;
    if (memberId) filter.memberId = memberId;
    if (type) filter.type = type;
    if (status) filter.status = status;

    // Add date range filter if provided
    if (startDate || endDate) {
      filter.transactionDate = {};
      if (startDate) filter.transactionDate.$gte = new Date(startDate);
      if (endDate) filter.transactionDate.$lte = new Date(endDate);
    }

    // Check authorization - regular users can only see their own transactions
    if (req.user.role !== 'admin' && req.user.role !== 'field_officer') {
      // For treasurer, only show transactions for groups they manage
      if (req.user.role === 'treasurer') {
        const managedGroups = await Group.find({ treasurer: req.user.id }).select('_id');
        const groupIds = managedGroups.map(g => g._id);
        filter.groupId = { $in: groupIds };
      } else {
        // For regular members, only show their own transactions
        filter.memberId = req.user.id;
      }
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const transactions = await Transaction.find(filter)
      .populate('groupId', 'name')
      .populate('memberId', 'firstName lastName registrationId')
      .populate('userId', 'firstName lastName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Transaction.countDocuments(filter);

    res.json({
      transactions,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        total,
        hasNext: skip + parseInt(limit) < total,
        hasPrev: parseInt(page) > 1
      }
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET api/transactions/:id
// @desc    Get a specific transaction
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id)
      .populate('groupId', 'name region district village')
      .populate('memberId', 'firstName lastName registrationId phone email')
      .populate('userId', 'firstName lastName email');

    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    // Authorization check
    if (req.user.role !== 'admin' && req.user.role !== 'field_officer') {
      if (req.user.role === 'treasurer') {
        // Treasurer can only access transactions for their groups
        const group = await Group.findById(transaction.groupId);
        if (group.treasurer.toString() !== req.user.id) {
          return res.status(403).json({ error: 'Access denied' });
        }
      } else {
        // Regular member can only access their own transactions
        if (transaction.memberId.toString() !== req.user.id) {
          return res.status(403).json({ error: 'Access denied' });
        }
      }
    }

    res.json({ transaction });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT api/transactions/:id
// @desc    Update a transaction
// @access  Private - Admin, Field Officer, Group Treasurer
router.put('/:id', auth, async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    // Authorization check
    const group = await Group.findById(transaction.groupId);
    if (req.user.role !== 'admin' && 
        req.user.role !== 'field_officer' && 
        group.treasurer.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Only allow updates to certain fields after creation
    const updateFields = {};
    const allowedUpdates = ['status', 'description', 'confirmed'];

    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        updateFields[field] = req.body[field];
      }
    });

    // If confirming transaction, set confirmation details
    if (updateFields.confirmed && !transaction.confirmed) {
      updateFields.confirmedBy = req.user.id;
      updateFields.confirmedAt = new Date();
    }

    const updatedTransaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true }
    )
      .populate('groupId', 'name')
      .populate('memberId', 'firstName lastName')
      .populate('userId', 'firstName lastName');

    res.json({ 
      msg: 'Transaction updated successfully', 
      transaction: updatedTransaction 
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   DELETE api/transactions/:id
// @desc    Delete a transaction
// @access  Private - Admin only
router.delete('/:id', auth, authorizeRoles('admin'), async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    // Store original values for rollback if needed
    const originalAmount = transaction.amount;
    const originalType = transaction.type;

    // Delete the transaction
    await Transaction.findByIdAndDelete(req.params.id);

    // Rollback the amounts in group and member
    const group = await Group.findById(transaction.groupId);
    const member = await Member.findById(transaction.memberId);

    if (group && member) {
      // Rollback group totals
      switch (originalType) {
        case 'deposit':
          group.totalSavings -= originalAmount;
          break;
        case 'withdrawal':
          group.totalSavings += originalAmount;
          break;
        case 'loan_disbursement':
          group.totalLoansOutstanding -= originalAmount;
          break;
        case 'loan_repayment':
          group.totalLoansOutstanding += originalAmount;
          break;
      }
      
      // Rollback member totals
      switch (originalType) {
        case 'deposit':
          member.totalSavings -= originalAmount;
          break;
        case 'withdrawal':
          member.totalSavings += originalAmount;
          break;
        case 'loan_disbursement':
          member.totalLoans -= originalAmount;
          member.outstandingLoans -= originalAmount;
          break;
        case 'loan_repayment':
          member.outstandingLoans += originalAmount;
          break;
      }

      await Promise.all([group.save(), member.save()]);
    }

    res.json({ msg: 'Transaction deleted successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;