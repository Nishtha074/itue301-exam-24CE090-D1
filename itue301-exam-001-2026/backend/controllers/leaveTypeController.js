const LeaveType = require('../models/LeaveType');

// @desc    Get all leave types
// @route   GET /api/v1/leave-types
// @access  Public
const getLeaveTypes = async (req, res, next) => {
  try {
    const leaveTypes = await LeaveType.find({});
    res.status(200).json(leaveTypes);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getLeaveTypes
};
