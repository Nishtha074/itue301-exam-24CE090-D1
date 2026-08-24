# Apex Employee Leave Management System

A COMPLETE, RUNNABLE, and EXAM-READY full-stack Employee Leave Management System built using **React** (Frontend), **Express.js** (Backend), and **MongoDB** (with Mongoose ORM).

The system features passwordless secure login, role-based route guards, automated leave duration calculation, direct leave balance updates (with automatic refunding on rejection), and a lazy-loaded HR dashboard.

---

## Folder Structure

```
itue301-exam-001-2026/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── LeaveRequestCard.jsx    # Custom card with status-specific badge colors
│   │   │   ├── Navbar.jsx              # Sticky header with session and role checks
│   │   │   └── ProtectedRoute.jsx      # Navigation guard (protects employee & HR routes)
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx           # Passwordless sign-in screen
│   │   │   ├── ApplyLeavePage.jsx      # Interactive application form with range checks
│   │   │   ├── MyLeavesPage.jsx        # Employee dashboard and leave list status filters
│   │   │   └── HRPanel.jsx             # Process panel for HR (Approve/Reject actions)
│   │   ├── context/
│   │   │   └── AuthContext.jsx         # React Context managing tokens and profile sessions
│   │   ├── services/
│   │   │   └── api.js                  # Centralized Axios client (attaches JWT headers)
│   │   ├── App.jsx                     # Master router mapping routes
│   │   ├── index.css                   # Custom global CSS design system
│   │   └── main.jsx                    # Vite app entry point
│   ├── index.html                      # HTML entry template (with metadata adjustments)
│   ├── vite.config.js                  # Vite configuration
│   └── package.json                    # Frontend dependencies (React, Router, Axios)
│
├── backend/
│   ├── config/
│   │   └── db.js                       # Mongoose connection & DB initialization helper
│   ├── middleware/
│   │   ├── authGuard.js                # Checks JWT Bearer headers & decrypts user state
│   │   ├── requestLogger.js            # Standardized server logger middleware
│   │   └── errorHandler.js             # Formats server responses securely
│   ├── models/
│   │   ├── Employee.js                 # Schema for employee accounts, balances, and roles
│   │   ├── LeaveType.js                # Schema for categories (Casual, Sick, Earned, CompOff)
│   │   └── LeaveRequest.js             # Schema detailing requests, dates, and processing status
│   ├── controllers/
│   │   ├── authController.js           # Validates emails, triggers logins and signs JWTs
│   │   ├── leaveController.js          # Handles applications, list retrievals, and approvals
│   │   └── leaveTypeController.js      # Public fetch handler for leave options
│   ├── routes/
│   │   ├── authRoutes.js               # Maps credentials route (/login)
│   │   ├── leaveRoutes.js              # Maps secure actions (/leaves, /leaves/my, status)
│   │   └── leaveTypeRoutes.js          # Maps public options endpoint (/leave-types)
│   ├── scripts/
│   │   └── seed.js                     # Standalone database setup seed script
│   ├── server.js                       # Express main server entry point with auto-seeding
│   ├── package.json                    # Backend dependencies (Express, Mongoose, JWT, CORS)
│   └── .env.example                    # Environment template
│
└── README.md                           # Documentation
```

---

## Environment Variables

The backend relies on the following configurations. An example file `.env.example` is located in the `backend/` directory:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/leave-management
JWT_SECRET=supersecretjwtkeyforleavemanagement123!@#
```

For immediate out-of-the-box operation, a valid local `.env` file has been automatically created.

---

## Database Seeding

The application contains **automated database seeding** at startup. When the backend connects to MongoDB, it checks for existing data. If no records are found, it seeds the following assets:

### 1. Leave Categories
- **Casual** (Max 10 days/year)
- **Sick** (Max 8 days/year)
- **Earned** (Max 12 days/year)
- **CompOff** (Max 5 days/year)

### 2. Demo User Profiles (Passwordless Login)
- **Employee**: `employee@example.com` (Balance: 20, designation: "Software Engineer")
- **Manager**: `manager@example.com` (Balance: 20, designation: "Engineering Manager")
- **HR Specialist**: `hr@example.com` (Balance: 20, designation: "HR Specialist", role: "hr")

---

## Installation & Startup

Follow these steps to run both services locally.

### Step 1: Run the Backend
1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the backend server:
   ```bash
   npm start
   ```
   *Note: Upon successful connection, the server will log `MongoDB Connected` and run auto-seeding if the DB is empty.*

### Step 2: Run the Frontend
1. Open a second terminal window and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Launch the Vite development server:
   ```bash
   npm run dev
   ```
4. Access the web interface by opening the URL printed in the terminal (typically `http://localhost:5173/`).

---

## Backend API Documentation

All API endpoints are versioned under `/api/v1`.

### 1. Authentication
* **POST `/api/v1/auth/login`**
  * *Access:* Public
  * *Request Body:*
    ```json
    { "email": "employee@example.com" }
    ```
  * *Success Response (200 OK):*
    ```json
    {
      "token": "JWT_BEARER_TOKEN",
      "employee": {
        "id": "MDB_OBJECT_ID",
        "name": "John Doe",
        "email": "employee@example.com",
        "department": "Engineering",
        "designation": "Software Engineer",
        "leaveBalance": 20,
        "role": "employee"
      },
      "role": "employee"
    }
    ```

### 2. Leave Types
* **GET `/api/v1/leave-types`**
  * *Access:* Public
  * *Success Response (200 OK):* Returns an array of available categories (Casual, Sick, Earned, CompOff).

### 3. Leave Requests
* **POST `/api/v1/leaves`**
  * *Access:* Private (Bearer token required)
  * *Request Body:*
    ```json
    {
      "leaveTypeId": "MDB_LEAVE_TYPE_OBJECT_ID",
      "fromDate": "2026-08-25",
      "toDate": "2026-08-27",
      "days": 3,
      "reason": "Family vacation"
    }
    ```
  * *Business Logic:* Validates that `days <= employee.leaveBalance`. If invalid, returns `400 Bad Request` with message `Insufficient leave balance`. If valid, deducts the balance immediately and returns `201 Created`.

* **GET `/api/v1/leaves/my`**
  * *Access:* Private (Bearer token required)
  * *Success Response (200 OK):* Returns an array of leave requests submitted by the logged-in employee, populated with Leave Type configurations.

* **GET `/api/v1/leaves`**
  * *Access:* Private (HR privileges required)
  * *Success Response (200 OK):* Returns all leave requests in the system, populated with Employee details and Leave Type configurations.

* **PATCH `/api/v1/leaves/:id/status`**
  * *Access:* Private (HR privileges required)
  * *Request Body:*
    ```json
    { "status": "approved" } // or "rejected"
    ```
  * *Business Logic:* Accepts only `approved` or `rejected` (returns `400` otherwise). If set to `rejected`, refunds the deducted duration back to the employee's `leaveBalance`. Returns `200 OK`.
