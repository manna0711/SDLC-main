const express = require('express');
const router = express.Router();
const EnrollmentController = require('../../controllers/api/EnrollmentController');
const { authenticate } = require('../../middlewares/auth');
const { isCourseOwnerOrAdmin } = require('../../middlewares/ownership');

// User or instructor/admin get progress info
router.get(
  '/courses/:courseId/progress/:userId',
  authenticate,
  EnrollmentController.getCourseProgress
);

// Instructor/admin update user progress on their course
router.put(
  '/courses/:courseId/progress',
  authenticate,
  isCourseOwnerOrAdmin,
  EnrollmentController.updateUserProgress
);

module.exports = router;
