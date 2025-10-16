

const express = require("express");
const router = express.Router();
const { authenticate } = require("../../middlewares/auth");
const { isCourseOwnerOrAdmin } = require("../../middlewares/ownership");
const uploadCourseThumbnail = require("../../middlewares/uploadCourseThumbnail");
const { uploadCourseVideo, handleMulterError } = require("../../middlewares/uploadCourseVideo");
const courseController = require("../../controllers/api/CourseController");
const validate = require("../../middlewares/validate");
const parseSections = require("../../middlewares/parseSections");
const { courseCreateSchema, courseUpdateSchema, rateCourseSchema } = require("../../validations/courseValidation");
const { uploadCourseMedia } = require("../../middlewares/uploadCourseMedia");

// ---------------- Public Routes ----------------
router.get("/all-courses", courseController.getAllCourses);
router.get("/category/:categoryId", courseController.getCoursesByCategoryId);// Get courses by category ID
router.get("/details/:id", courseController.getCourseById);
// Get all reviews for a course
router.get('/:id/reviews', courseController.getCourseReviews);
// ---------------- Protected Routes ----------------
// Create course (only instructor or admin)
router.post(
  "/create-course",
  authenticate,
  uploadCourseMedia,
  parseSections,
  validate(courseCreateSchema),
  courseController.createCourse
);


// Update course (only owner or admin)
router.put(
  "/update-course/:id",
  authenticate,
  isCourseOwnerOrAdmin,
  uploadCourseMedia, 
  validate(courseUpdateSchema),
  courseController.updateCourse
);


// Delete course (only owner or admin)
router.delete(
  "/delete-course/:id",
  authenticate,
  isCourseOwnerOrAdmin,
  courseController.deleteCourse
);

// Enroll in course (students)
router.post("/:id/enroll", authenticate, courseController.enrollStudent);

// Upload lecture video (only owner or admin)
router.post(
  "/:id/upload-lecture-video",
  authenticate,
  isCourseOwnerOrAdmin,
  uploadCourseVideo.single("video"),
  handleMulterError,
  courseController.uploadLectureVideo
);

// Admin: Approve/Reject lecture video
router.post(
  '/admin/update-lecture-status',
  authenticate,
  (req, res, next) => {
    // Only allow admins
    if (req.user?.role !== 'Admin') {
      return res.status(403).json({ message: 'Forbidden: Admins only' });
    }
    next();
  },
  courseController.updateLectureStatus
);

// Get full course content for enrolled users, instructor, or admin
router.get('/:id/content', authenticate, courseController.getCourseContentForUser);

// Rate course (students)
// Route to rate a course (only authenticated users)
router.post('/:id/rate', authenticate, validate(rateCourseSchema), courseController.rateCourse);

module.exports = router;
