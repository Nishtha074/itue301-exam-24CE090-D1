const express = require('express');
const router = express.Router();
const { 
  applyLeave, 
  getMyLeaves, 
  getAllLeaves, 
  updateLeaveStatus 
} = require('../controllers/leaveController');
const authGuard = require('../middleware/authGuard');

// Apply authGuard to all routes in this file
router.use(authGuard);

router.post('/', applyLeave);
router.get('/my', getMyLeaves);
router.get('/', getAllLeaves);
router.patch('/:id/status', updateLeaveStatus);

module.exports = router;
