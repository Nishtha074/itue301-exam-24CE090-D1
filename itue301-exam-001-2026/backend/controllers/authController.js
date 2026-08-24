const Employee = require('../models/Employee');
const jwt = require('jsonwebtoken');

// @desc    Authenticate employee & get token
// @route   POST /api/v1/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      res.statusCode = 400;
      throw new Error('Please provide an email address');
    }

    const employee = await Employee.findOne({ email: email.toLowerCase().trim() });

    if (!employee) {
      res.statusCode = 404;
      throw new Error('Employee not found');
    }

    // Generate JWT Token
    const token = jwt.sign(
      {
        id: employee._id,
        email: employee.email,
        role: employee.role
      },
      process.env.JWT_SECRET || 'supersecretjwtkeyforleavemanagement123!@#',
      {
        expiresIn: '30d'
      }
    );

    res.status(200).json({
      token,
      employee: {
        id: employee._id,
        name: employee.name,
        email: employee.email,
        department: employee.department,
        designation: employee.designation,
        leaveBalance: employee.leaveBalance,
        role: employee.role
      },
      role: employee.role
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  login
};
