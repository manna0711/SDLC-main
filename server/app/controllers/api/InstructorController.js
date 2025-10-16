const Instructor = require("../../models/Instructor");
const User = require("../../models/User");
const slugify = require('../../utils/slugify');

class InstructorController {

  // Request to become an instructor (with ID proof PDF upload and validation)
  async requestInstructor(req, res, next) {
    // Store idProof as relative path
    if (req.file && req.file.filename) {
      req.body.idProof = `/uploads/instructors/${req.file.filename}`;
    }
    // Parse socialLinks as JSON if sent as string
    if (req.body.socialLinks && typeof req.body.socialLinks === 'string') {
      try {
        req.body.socialLinks = JSON.parse(req.body.socialLinks);
      } catch (e) {
        return res.status(400).json({ message: "Invalid socialLinks format" });
      }
    }
    try {
      const userId = req.user._id;

      // Check if already requested
      const existing = await Instructor.findOne({ user: userId });
      if (existing) {
        return res.status(400).json({ message: "You have already requested to become an instructor." });
      }

      // Validate required fields
      const { bio, expertise, socialLinks, idProof } = req.body;
      if (!bio || !expertise || !Array.isArray(expertise) || expertise.length === 0) {
        return res.status(400).json({ message: "Bio and at least one expertise are required." });
      }

      // Validate idProof
      if (!idProof) {
        return res.status(400).json({ message: "idProof (PDF) is required." });
      }

      // Generate slug from user's name
      const user = await User.findById(userId);
      const slug = slugify(user.name);

      // Optionally, send OTP for instructor application verification (if needed)
      // You can add OTP logic here if you want extra security

      const instructor = new Instructor({
        user: userId,
        bio,
        expertise,
        socialLinks,
        idProof,
        slug,
        isApproved: false,
        applicationStatus: 'pending'
      });

      await instructor.save();

      res.status(201).json({ message: "Instructor request submitted successfully.", instructor });
    } catch (error) {
      next(error);
    }
  }

  // Get current user's instructor application status
  async getMyInstructorStatus(req, res, next) {
    try {
      const userId = req.user._id;
      const instructor = await Instructor.findOne({ user: userId });
      if (!instructor) {
        return res.status(404).json({ message: "No instructor application found." });
      }
      res.json({
        applicationStatus: instructor.applicationStatus,
        isApproved: instructor.isApproved
      });
    } catch (error) {
      next(error);
    }
  }

  // Public: Get all approved instructors
  async getApprovedInstructors(req, res, next) {
    try {
      const instructors = await Instructor.find({ isApproved: true, applicationStatus: 'approved' }).populate("user", "-password");
      res.json(instructors);
    } catch (error) {
      next(error);
    }
  }

  // Get details of a single instructor by ID
  // Find instructor by user id
  async getInstructorByUserId(req, res, next) {
    try {
      const userId = req.params.userId;
      const instructor = await Instructor.findOne({ user: userId }).populate("user", "-password");
      if (!instructor) return res.status(404).json({ message: "Instructor not found." });
      res.json(instructor);
    } catch (error) {
      next(error);
    }
  }


  // Edit instructor profile (requires authentication)
  async editInstructorProfile(req, res, next) {
    try {
      const userId = req.user._id;
      const instructor = await Instructor.findOne({ user: userId });
      if (!instructor) {
        return res.status(404).json({ message: "Instructor profile not found." });
      }

      // Update fields if provided
      const { bio, expertise, socialLinks } = req.body;
      if (bio) instructor.bio = bio;
      if (expertise && Array.isArray(expertise) && expertise.length > 0) instructor.expertise = expertise;
      if (socialLinks) instructor.socialLinks = socialLinks;

      // Do NOT update id field or uploaded file during profile edit

      // After update, set approval to false and status to pending
      instructor.isApproved = false;
      instructor.applicationStatus = 'pending';

      await instructor.save();
      res.status(200).json({ message: "Profile updated. Awaiting admin approval.", instructor });
    } catch (error) {
      next(error);
    }
  }

}

module.exports = new InstructorController();