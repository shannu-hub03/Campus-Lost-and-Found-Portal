const { Item, Claim, User } = require('../services/dbService');

// @desc    Get dashboard statistics for Admin
// @route   GET /api/admin/stats
// @access  Private (Admin)
exports.getAdminStats = async (req, res, next) => {
  try {
    const totalItems = await Item.countDocuments({});
    const activeLost = await Item.countDocuments({ type: 'lost', status: 'open' });
    const activeFound = await Item.countDocuments({ type: 'found', status: 'open' });
    const claimedItems = await Item.countDocuments({ status: 'claimed' });
    const resolvedItems = await Item.countDocuments({ status: 'resolved' });
    const pendingClaims = await Claim.countDocuments({ status: 'pending' });
    const totalClaims = await Claim.countDocuments({});
    const totalUsers = await User.countDocuments({});

    // Recovery rate percentage
    const recoveryRate = totalItems > 0 
      ? Math.round((resolvedItems / totalItems) * 100) 
      : 0;

    // Category distribution
    const allItems = await Item.find({});
    const categoryStats = {};
    const buildingStats = {};
    const monthlyStats = {};

    allItems.forEach(item => {
      // Category count
      categoryStats[item.category] = (categoryStats[item.category] || 0) + 1;

      // Building count
      const b = item.location.building || 'Other';
      buildingStats[b] = (buildingStats[b] || 0) + 1;

      // Monthly activity
      const monthYear = new Date(item.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric'
      });
      monthlyStats[monthYear] = (monthlyStats[monthYear] || 0) + 1;
    });

    res.status(200).json({
      success: true,
      stats: {
        totalItems,
        activeLost,
        activeFound,
        claimedItems,
        resolvedItems,
        pendingClaims,
        totalClaims,
        totalUsers,
        recoveryRate,
        categoryStats,
        buildingStats,
        monthlyStats
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all users (Admin only)
// @route   GET /api/admin/users
// @access  Private (Admin)
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({});
    res.status(200).json({
      success: true,
      count: users.length,
      users: users.map(u => ({
        _id: u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        studentId: u.studentId,
        department: u.department,
        createdAt: u.createdAt
      }))
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Change user role (Admin only)
// @route   PUT /api/admin/users/:id/role
// @access  Private (Admin)
exports.updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['student', 'faculty', 'staff', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role provided.' });
    }

    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: `User role updated to ${role}.`,
      user: updated
    });
  } catch (err) {
    next(err);
  }
};
