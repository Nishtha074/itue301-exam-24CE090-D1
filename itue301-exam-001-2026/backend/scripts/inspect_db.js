const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Employee = require('../models/Employee');
const LeaveType = require('../models/LeaveType');

dotenv.config();

const inspect = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;
    console.log('Connecting to MONGO_URI:', mongoUri);
    
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB successfully!');

    // 1. Get collection names
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('\n--- Active Collections in Database ---');
    collections.forEach(col => console.log(` - ${col.name}`));

    // 2. Count Employees
    const employeeCount = await Employee.countDocuments();
    console.log(`\nEmployee Count in Mongoose model: ${employeeCount}`);

    // 3. Print all Employees
    const employees = await Employee.find({});
    console.log('\n--- Employees in Database ---');
    if (employees.length === 0) {
      console.log('No employee records found in the collection.');
    } else {
      employees.forEach(emp => {
        console.log(`ID: ${emp._id} | Name: ${emp.name} | Email: ${emp.email} | Role: ${emp.role} | Balance: ${emp.leaveBalance}`);
      });
    }

    // 4. Count Leave Types
    const leaveTypeCount = await LeaveType.countDocuments();
    console.log(`\nLeaveType Count in Mongoose model: ${leaveTypeCount}`);

    const leaveTypes = await LeaveType.find({});
    console.log('\n--- Leave Types in Database ---');
    if (leaveTypes.length === 0) {
      console.log('No leave types found.');
    } else {
      leaveTypes.forEach(lt => {
        console.log(`ID: ${lt._id} | Name: ${lt.name} | MaxDays: ${lt.maxDaysPerYear}`);
      });
    }

    mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Database connection or query error:', error.message);
    process.exit(1);
  }
};

inspect();
