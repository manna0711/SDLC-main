const EnrollmentModel = require("../../models/Enrollment");
const Course = require("../../models/Course");

class EnrollmentController {

  // Instructors/Admin update progress or mark course completed for a user
  async updateUserProgress(req, res, next) {
    try {
      const { courseId } = req.params;
      const { userId, progress, completed } = req.body;

      // course and enrollment validation
      const course = await Course.findById(courseId);
      if (!course) return res.status(404).json({ message: "Course not found" });

      // Check if req.user is admin or course instructor
      if (
        req.user.role !== 'Admin' &&
        course.instructor.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({ message: "Forbidden: Not course owner or admin" });
      }

      // Find or create enrollment record
      let enrollment = await EnrollmentModel.findOne({ user: userId, course: courseId });
      if (!enrollment) {
        enrollment = new EnrollmentModel({ user: userId, course: courseId });
      }

      if (progress !== undefined) {
        // Accept progress % in 0-100 range
        if (progress < 0 || progress > 100) {
          return res.status(400).json({ message: "Invalid progress value" });
        }
        enrollment.progress = progress;
      }

      if (completed !== undefined) {
        enrollment.completed = completed;
      }

      await enrollment.save();

      res.json({ message: "User progress updated", enrollment });
    } catch (err) {
      next(err);
    }
  }

  // Get progress for a given course and user (for user or admin/instructor)
  async getCourseProgress(req, res, next) {
    try {
      const { courseId, userId } = req.params;
      
      // If userId param omitted, use current user
      const fetchingUserId = userId || req.user._id;

      // Permission check: user himself, or admin, or course instructor
      const course = await Course.findById(courseId);
      if (!course) return res.status(404).json({ message: "Course not found" });

      if (
        fetchingUserId.toString() !== req.user._id.toString() &&
        req.user.role !== 'Admin' &&
        course.instructor.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({ message: "Forbidden: Cannot view other user's progress" });
      }

      const enrollment = await EnrollmentModel.findOne({ user: fetchingUserId, course: courseId });
      if (!enrollment) {
        return res.json({ progress: 0, completed: false, completedLectures: [] });
      }

      res.json({
        progress: enrollment.progress,
        completed: enrollment.completed,
        completedLectures: enrollment.completedLectures
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new EnrollmentController();
