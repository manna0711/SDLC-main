const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middlewares/auth');
const AdminController = require('../../controllers/admin/AdminController');

//login
router.post('/login', AdminController.login);
// Dashboard GET route
router.get('/dashboard', AdminController.dashboard);
// ✅ All routes below require Admin role


//get all users
router.get('/all-users', authenticate, authorize('manage_users'), AdminController.getAllUsers);
//block user
router.post('/block/:id', authenticate, authorize('block_user'), AdminController.blockUser);
//unblock user
router.post('/unblock/:id', authenticate, authorize('unblock_user'), AdminController.unblockUser);
// Admin fetches all instructors
router.get('/all-instructors', authenticate, authorize('manage_instructors'), AdminController.getAllInstructors);
// Approve instructor application
router.post('/approve-instructor/:id', authenticate, authorize('manage_instructors'), AdminController.approveInstructor);

module.exports = router;
