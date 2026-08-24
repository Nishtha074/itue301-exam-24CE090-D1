const mongoose = require('mongoose');

const LeaveTypeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Leave type name is required'],
    enum: {
      values: ['Casual', 'Sick', 'Earned', 'CompOff'],
      message: '{VALUE} is not a valid leave type'
    },
    unique: true
  },
  maxDaysPerYear: {
    type: Number,
    required: [true, 'Max days per year is required']
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('LeaveType', LeaveTypeSchema);
