const LeaveRequest = require('../models/LeaveRequest');
const Employee = require('../models/Employee');
const LeaveType = require('../models/LeaveType');

// @desc    Apply for a leave
// @route   POST /api/v1/leaves
// @access  Private
const applyLeave = async (req, res, next) => {
  try {
    const { leaveTypeId, fromDate, toDate, days, reason } = req.body;
    const employeeId = req.user.id;

    if (!leaveTypeId || !fromDate || !toDate || !days) {
      res.statusCode = 400;
      throw new Error('Please provide leaveTypeId, fromDate, toDate, and days');
    }

    // Find the employee
    const employee = await Employee.findById(employeeId);
    if (!employee) {
      res.statusCode = 404;
      throw new Error('Employee not found');
    }

    // Validate leave balance
    if (days > employee.leaveBalance) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient leave balance'
      });
    }

    // Create the leave request
    const leaveRequest = await LeaveRequest.create({
      employeeId,
      leaveTypeId,
      fromDate,
      toDate,
      days,
      reason,
      status: 'pending'
    });

    // Deduct leave balance
    employee.leaveBalance -= days;
    await employee.save();

    res.status(201).json({
      success: true,
      message: 'Leave applied successfully',
      leaveRequest
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current employee's leave requests
// @route   GET /api/v1/leaves/my
// @access  Private
const getMyLeaves = async (req, res, next) => {
  try {
    const employeeId = req.user.id;
    const leaves = await LeaveRequest.find({ employeeId })
      .populate('leaveTypeId', 'name maxDaysPerYear')
      .sort({ createdAt: -1 });

    res.status(200).json(leaves);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all leave requests (for HR panel)
// @route   GET /api/v1/leaves
// @access  Private (HR only)
const getAllLeaves = async (req, res, next) => {
  try {
    // Optional check: verify if requester is HR
    if (req.user.role !== 'hr') {
      res.statusCode = 403;
      throw new Error('Access denied. HR privileges required.');
    }

    const leaves = await LeaveRequest.find({})
      .populate('employeeId', 'name email department designation leaveBalance')
      .populate('leaveTypeId', 'name maxDaysPerYear')
      .sort({ createdAt: -1 });

    res.status(200).json(leaves);
  } catch (error) {
    next(error);
  }
};

// @desc    Approve or reject leave request
// @route   PATCH /api/v1/leaves/:id/status
// @access  Private (HR only)
const updateLeaveStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    // Validate allowed status transitions
    const ALLOWED = ['approved', 'rejected'];
    if (!status || !ALLOWED.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Only 'approved' or 'rejected' are allowed.`
      });
    }

    // Find the leave request
    const leaveRequest = await LeaveRequest.findById(id);
    if (!leaveRequest) {
      res.statusCode = 404;
      throw new Error('Leave request not found');
    }

    // Retrieve the employee to modify their leave balance if needed
    const employee = await Employee.findById(leaveRequest.employeeId);
    if (!employee) {
      res.statusCode = 404;
      throw new Error('Employee associated with this leave request not found');
    }

    const oldStatus = leaveRequest.status;

    // If status isn't changing, just return it
    if (oldStatus === status) {
      return res.status(200).json({
        success: true,
        leaveRequest
      });
    }

    // Balance adjust logic:
    // If request goes to 'rejected' from 'pending' or 'approved', refund the balance.
    if (status === 'rejected') {
      if (oldStatus === 'pending' || oldStatus === 'approved') {
        employee.leaveBalance += leaveRequest.days;
      }
    } 
    // If request goes back to 'approved' from 'rejected' (or is approved for the first time), 
    // and was previously 'rejected' (meaning balance was already refunded), deduct again.
    else if (status === 'approved') {
      if (oldStatus === 'rejected') {
        if (employee.leaveBalance < leaveRequest.days) {
          res.statusCode = 400;
          throw new Error('Cannot approve. Employee has insufficient leave balance.');
        }
        employee.leaveBalance -= leaveRequest.days;
      }
    }

    // Save changes
    await employee.save();
    leaveRequest.status = status;
    await leaveRequest.save();

    res.status(200).json({
      success: true,
      message: `Leave request status updated to ${status}`,
      leaveRequest
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyLeave,
  getMyLeaves,
  getAllLeaves,
  updateLeaveStatus
};
