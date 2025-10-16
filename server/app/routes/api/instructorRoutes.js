const express = require("express");
const router = express.Router();
const InstructorController = require("../../controllers/api/InstructorController");
const { uploadInstructorImage, uploadInstructorIdProof } = require("../../middlewares/uploadInstructorImage");
const { authenticate, authorize } = require("../../middlewares/auth");
const validate = require("../../middlewares/validate");
const { instructorRequestSchema } = require("../../validations/instructorValidation");

// User requests instructor role with ID proof PDF upload
router.post(
  "/request",
  authenticate,
  uploadInstructorIdProof.single("idProof"),
  InstructorController.requestInstructor
);

// Get current user's instructor application status
router.get('/my-status', authenticate, InstructorController.getMyInstructorStatus);

// Public: Get all approved instructors
router.get("/all-instructors", InstructorController.getApprovedInstructors);

// Public: Get details of a single instructor by ID
router.get('/:id', InstructorController.getInstructorByUserId);

// Instructor edits profile (requires authentication)
router.post(
  "/edit-profile",
  authenticate,
  InstructorController.editInstructorProfile
);

module.exports = router;