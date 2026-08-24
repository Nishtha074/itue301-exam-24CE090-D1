const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');

// Load environment variables
dotenv.config();

// Initialize express app
const app = express();

// Connect to Database
connectDB().then(async () => {
  // Auto-seeding logic
  try {
    const Employee = require('./models/Employee');
    const LeaveType = require('./models/LeaveType');
    
    const employeeCount = await Employee.countDocuments();
    const leaveTypeCount = await LeaveType.countDocuments();

    if (employeeCount === 0 || leaveTypeCount === 0) {
      console.log('Database is empty. Running auto-seed...');
      
      if (leaveTypeCount === 0) {
        const leaveTypes = [
          { name: 'Casual', maxDaysPerYear: 10 },
          { name: 'Sick', maxDaysPerYear: 8 },
          { name: 'Earned', maxDaysPerYear: 12 },
          { name: 'CompOff', maxDaysPerYear: 5 }
        ];
        await LeaveType.insertMany(leaveTypes);
        console.log('Auto-seeded Leave Types.');
      }

      if (employeeCount === 0) {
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
        await Employee.insertMany(employees);
        console.log('Auto-seeded default Employees.');
      }
      console.log('Auto-seeding complete.');
    }
  } catch (error) {
    console.error('Error during auto-seeding:', error.message);
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(requestLogger);

// Mount routes
app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1/leave-types', require('./routes/leaveTypeRoutes'));
app.use('/api/v1/leaves', require('./routes/leaveRoutes'));

// Root endpoint for testing connection
app.get('/', (req, res) => {
  res.json({ message: 'Employee Leave Management System API is running.' });
});

// Error handling middleware (must be after routes)
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
