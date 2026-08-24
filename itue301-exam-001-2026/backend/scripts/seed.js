const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Employee = require('../models/Employee');
const LeaveType = require('../models/LeaveType');
const LeaveRequest = require('../models/LeaveRequest');

// Load env vars
dotenv.config();

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/leave-management';
    await mongoose.connect(mongoUri);
    console.log('MongoDB Connected for Seeding...');

    // Clear existing data (optional but recommended for a clean demo slate)
    await Employee.deleteMany({});
    await LeaveType.deleteMany({});
    await LeaveRequest.deleteMany({});
    console.log('Cleared existing collections.');

    // 1. Seed Leave Types
    const leaveTypes = [
      { name: 'Casual', maxDaysPerYear: 10 },
      { name: 'Sick', maxDaysPerYear: 8 },
      { name: 'Earned', maxDaysPerYear: 12 },
      { name: 'CompOff', maxDaysPerYear: 5 }
    ];

    const createdLeaveTypes = await LeaveType.insertMany(leaveTypes);
    console.log('Leave Types Seeded successfully:', createdLeaveTypes.map(t => t.name));

    // 2. Seed Employees (1 Employee, 1 Manager, 1 HR)
    const employees = [
      {
        name: 'John Doe',
        email: 'employee@example.com',
        department: 'Engineering',
        designation: 'Software Engineer',
        leaveBalance: 20,
        role: 'employee'
      },
      {
        name: 'Jane Smith',
        email: 'manager@example.com',
        department: 'Engineering',
        designation: 'Engineering Manager',
        leaveBalance: 20,
        role: 'employee'
      },
      {
        name: 'Sarah Jenkins',
        email: 'hr@example.com',
        department: 'Human Resources',
        designation: 'HR Specialist',
        leaveBalance: 20,
        role: 'hr'
      }
    ];

    const createdEmployees = await Employee.insertMany(employees);
    console.log('Employees Seeded successfully:', createdEmployees.map(e => `${e.name} (${e.role})`));

    console.log('Database Seeding Complete!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error.message);
    process.exit(1);
  }
};

seedData();
