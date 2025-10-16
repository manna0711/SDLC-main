// course owner or admin

const Course = require('../models/Course');

exports.isCourseOwnerOrAdmin = async (req, res, next) => {
    try {
        const courseId = req.params.id;
        const course = await Course.findById(courseId);
        if (!course) return res.status(404).json({ message: 'Course not found' });

        // Admin bypass
        if (req.user.role === 'Admin') {
            req.course = course;
            return next();
        }

        // Instructors must be owner
        if (course.instructor.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Forbidden: not your course' });
        }

        req.course = course;
        next();
    } catch (err) {
        next(err);
    }
};
