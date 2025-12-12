const express = require('express');
const Group = require('../models/Group');
const Member = require('../models/Member');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const { auth, authorizeRoles } = require('../middleware/auth');
const router = express.Router();

// @route   POST api/groups
// @desc    Create a new group
// @access  Private - Admin, Field Officer
router.post('/', auth, authorizeRoles('admin', 'field_officer'), async (req, res) => {
  try {
    const { name, description, region, district, village, treasurer, meetingDay, meetingTime, meetingLocation } = req.body;

    // Validate required fields
    if (!name || !region || !district || !village || !treasurer) {
      return res.status(400).json({ error: 'Name, region, district, village, and treasurer are required' });
    }

    // Check if treasurer exists and has proper role
    const treasurerUser = await User.findById(treasurer);
    if (!treasurerUser || (treasurerUser.role !== 'treasurer' && treasurerUser.role !== 'field_officer')) {
      return res.status(400).json({ error: 'Invalid treasurer selected' });
    }

    const group = new Group({
      name,
      description,
      region,
      district,
      village,
      treasurer,
      meetingDay,
      meetingTime,
      meetingLocation
    });

    await group.save();

    res.status(201).json({ msg: 'Group created successfully', group });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET api/groups
// @desc    Get all groups (with optional filtering)
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { region, district, isActive } = req.query;
    let filter = {};

    if (region) filter.region = region;
    if (district) filter.district = district;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const groups = await Group.find(filter)
      .populate('treasurer', 'firstName lastName email phone')
      .populate('members', 'firstName lastName registrationId')
      .sort({ createdAt: -1 });

    res.json({ groups });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET api/groups/:id
// @desc    Get a specific group
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate('treasurer', 'firstName lastName email phone')
      .populate('members', 'firstName lastName registrationId totalSavings totalLoans outstandingLoans')
      .populate('documents');

    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    res.json({ group });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT api/groups/:id
// @desc    Update a group
// @access  Private - Admin, Field Officer, Treasurer
router.put('/:id', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    // Check authorization - only admin, field officer, or assigned treasurer can update
    if (req.user.role !== 'admin' && 
        req.user.role !== 'field_officer' && 
        group.treasurer.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const updateFields = {};
    const allowedUpdates = [
      'name', 'description', 'district', 'village', 'meetingDay', 'meetingTime', 
      'meetingLocation', 'isActive', 'savingsTarget', 'loanInterestRate', 'maxLoanAmount'
    ];

    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        updateFields[field] = req.body[field];
      }
    });

    const updatedGroup = await Group.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true }
    );

    res.json({ msg: 'Group updated successfully', group: updatedGroup });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   DELETE api/groups/:id
// @desc    Delete a group
// @access  Private - Admin only
router.delete('/:id', auth, authorizeRoles('admin'), async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    // Remove group and associated data
    await Group.findByIdAndDelete(req.params.id);
    
    // Also remove references to this group in members
    await Member.updateMany(
      { groups: req.params.id },
      { $pull: { groups: req.params.id } }
    );
    
    // Transactions will remain for historical records
    
    res.json({ msg: 'Group deleted successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET api/groups/:id/stats
// @desc    Get group statistics
// @access  Private
router.get('/:id/stats', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    // Calculate additional stats
    const memberCount = group.members.length;
    
    // Get recent transactions
    const recentTransactions = await Transaction.find({ 
      groupId: req.params.id 
    })
    .sort({ createdAt: -1 })
    .limit(10);

    // Calculate total deposits and withdrawals for the group
    const depositStats = await Transaction.aggregate([
      { $match: { groupId: group._id, type: 'deposit' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const withdrawalStats = await Transaction.aggregate([
      { $match: { groupId: group._id, type: 'withdrawal' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const loanStats = await Transaction.aggregate([
      { $match: { groupId: group._id, type: { $in: ['loan_disbursement', 'loan_repayment'] } } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' }
        }
      }
    ]);

    const stats = {
      memberCount,
      totalSavings: group.totalSavings,
      totalLoansOutstanding: group.totalLoansOutstanding,
      totalDeposits: depositStats[0]?.total || 0,
      totalWithdrawals: withdrawalStats[0]?.total || 0,
      totalLoansDisbursed: loanStats.find(l => l._id === 'loan_disbursement')?.total || 0,
      totalLoansRepaid: loanStats.find(l => l._id === 'loan_repayment')?.total || 0,
      recentTransactions
    };

    res.json({ stats });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;