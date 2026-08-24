const mongoose = require('mongoose');

const EmployeeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email address']
  },
  department: {
    type: String,
    required: [true, 'Department is required'],
    trim: true
  },
  designation: {
    type: String,
    required: [true, 'Designation is required'],
    trim: true
  },
  leaveBalance: {
    type: Number,
    default: 20,
    min: [0, 'Leave balance cannot be negative']
  },
  role: {
    type: String,
    enum: ['employee', 'hr'],
    default: 'employee'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Employee', EmployeeSchema);
