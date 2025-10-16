const express = require("express");
const router = express.Router();
const uploadUserImage = require("../../middlewares/uploadUserImage");
const { authenticate } = require("../../middlewares/auth");
const validate = require("../../middlewares/validate");
const { registerSchema, loginSchema, verifyEmailSchema, forgotPasswordSchema, resetPasswordSchema } = require("../../validations/authValidation");
const { profileUpdateSchema } = require("../../validations/profileValidation");
const AuthController = require("../../controllers/api/AuthController");

// Register with profile image upload and validation
router.post(
  "/register",
  uploadUserImage.single("profileImage"),
  validate(registerSchema),AuthController.register
);

// Verify email with OTP
router.post("/verify-email", validate(verifyEmailSchema), AuthController.verifyEmail);

// Resend OTP for email verification
router.post("/resend-otp", AuthController.resendOtp);

// Login with validation
router.post("/login", validate(loginSchema), AuthController.login);

// Get current user's profile info
router.get("/user-profile", authenticate, AuthController.getProfile);

// update profile (only logged in user)
router.post(
  "/update-profile",
  authenticate,
  uploadUserImage.single("profileImage"),
  validate(profileUpdateSchema),
  AuthController.updateProfile
);

// Forgot password (send OTP)
router.post("/forgot-password", validate(forgotPasswordSchema), AuthController.forgotPassword);

// Reset password with OTP
router.post("/reset-password", validate(resetPasswordSchema), AuthController.resetPassword);

module.exports = router;