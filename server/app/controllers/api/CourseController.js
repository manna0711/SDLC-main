
const Course = require("../../models/Course");
const fs = require("fs");
const path = require("path");
const mongoose = require('mongoose');

class CourseController {

  // Get full course content for enrolled users, instructor, or admin
  async getCourseContentForUser(req, res, next) {
    try {
      const course = await Course.findById(req.params.id)
        .populate("category")
        .populate("instructor")
        .populate("enrolledStudents");
      if (!course) return res.status(404).json({ error: "Course not found" });

      const userId = req.user._id;
      const isEnrolled = course.enrolledStudents.some(s => s.equals(userId));
      const isInstructor = course.instructor && course.instructor.equals(userId);
      const isAdmin = req.user?.role === "Admin";

      if (isEnrolled || isInstructor || isAdmin) {
        // Return full course content (all sections and lectures, including video URLs)
        return res.json({
          courseId: course._id,
          title: course.title,
          description: course.description,
          sections: course.sections,
          instructor: course.instructor,
          category: course.category,
          thumbnail: course.thumbnail
        });
      } else {
        // Not authorized
        return res.status(403).json({ message: "You are not enrolled in this course." });
      }
    } catch (error) {
      next(error);
    }
  }
  
  // Create Course (with thumbnail upload, sections/lectures)
  async createCourse(req, res, next) {
    try {
      const { title, description, price, category, sections } = req.body;

      // Thumbnail
      const thumbnail = req.files && req.files.thumbnail && req.files.thumbnail[0]
        ? `/uploads/course/thumbnails/${req.files.thumbnail[0].filename}`
        : null;

      // Parse sections JSON string (if needed)
      let parsedSections = sections;
      if (typeof sections === "string") parsedSections = JSON.parse(sections);

      // Attach uploaded video paths to corresponding lectures
      if (req.files && req.files.videos && Array.isArray(parsedSections)) {
        let videoFiles = req.files.videos; // array, order must correspond to lectures!
        let videoIdx = 0;
        for (let section of parsedSections) {
          if (section.lectures && Array.isArray(section.lectures)) {
            for (let lecture of section.lectures) {
              if (videoIdx < videoFiles.length) {
                lecture.videoUrl = `/uploads/course/videos/${videoFiles[videoIdx].filename}`;
                videoIdx++;
              }
            }
          }
        }
      }

      const instructor = req.user._id;
      const course = new Course({
        title,
        description,
        price,
        category,
        instructor,
        thumbnail,
        sections: parsedSections
      });
      await course.save();
      res.status(201).json({ message: "Course created successfully", course });
    } catch (error) {
      next(error);
    }
  }


  // Get All Courses
  async getAllCourses(req, res, next) {
    try {
      const courses = await Course.find()
        .populate("category")
        .populate("instructor")
        .populate("enrolledStudents");
      res.json(courses);
    } catch (error) {
      next(error);
    }
  }

  // Get Course By Id (filter lectures by status for non-admins)
  async getCourseById(req, res, next) {
    try {
      const course = await Course.findById(req.params.id)
        .populate("category")
        .populate("instructor")
        .populate("enrolledStudents");

      if (!course) return res.status(404).json({ error: "Course not found" });

      let canViewMaterials = false;
      const userId = req.user?._id;
      let isAdmin = false;
      let isInstructor = false;

      if (userId) {
        const isEnrolled = course.enrolledStudents.some(s => s.equals(userId));
        isInstructor = course.instructor && course.instructor.equals(userId);
        isAdmin = req.user?.role === "Admin";
        if (isEnrolled || isInstructor || isAdmin) {
          canViewMaterials = true;
        }
      }

      // Deep copy to avoid mutating db object
      const courseObj = course.toObject();

      // For non-admins/instructors, only show approved lectures
      if (!isAdmin && !isInstructor) {
        courseObj.sections = courseObj.sections.map(sec => ({
          sectionTitle: sec.sectionTitle,
          lectures: sec.lectures
            .filter(l => l.status === 'approved' || l.isPreview)
            .map(l => ({
              title: l.title,
              isPreview: l.isPreview,
              videoUrl: l.isPreview ? l.videoUrl : undefined,
              duration: l.duration
            }))
        }));
        return res.json(courseObj);
      }

      // Admins/instructors see all lectures
      return res.json(courseObj);
    } catch (error) {
      next(error);
    }
  }

  // Admin: Update lecture status (approve/reject)
  async updateLectureStatus(req, res, next) {
    try {
      const { courseId, sectionIndex, lectureIndex } = req.body;
      const { status } = req.body; // 'approved' or 'rejected'
      if (!['approved', 'rejected', 'pending'].includes(status)) {
        return res.status(400).json({ message: "Invalid status value" });
      }
      const course = await Course.findById(courseId);
      if (!course) return res.status(404).json({ error: "Course not found" });
      if (
        sectionIndex === undefined ||
        lectureIndex === undefined ||
        !course.sections[sectionIndex] ||
        !course.sections[sectionIndex].lectures[lectureIndex]
      ) {
        return res.status(400).json({ message: "Invalid section or lecture index" });
      }
      course.sections[sectionIndex].lectures[lectureIndex].status = status;
      await course.save();
      res.json({ message: `Lecture status updated to ${status}`, course });
    } catch (error) {
      next(error);
    }
  }

  // Get Courses by Category ID
  async getCoursesByCategoryId(req, res, next) {
    try {
      const { categoryId } = req.params;
      const courses = await Course.find({ category: categoryId })
        .populate("category")
        .populate("instructor")
        .populate("enrolledStudents");
      res.json(courses);
    } catch (error) {
      next(error);
    }
  }

  // Update Course (with thumbnail cleanup)
  async updateCourse(req, res, next) {
    try {
      const course = await Course.findById(req.params.id);
      if (!course) return res.status(404).json({ error: "Course not found" });
      const { title, description, price, category, instructor, sections } = req.body;
      if (title) course.title = title;
      if (description) course.description = description;
      if (price) course.price = price;
      if (category) course.category = category;
      if (instructor) course.instructor = instructor;
      if (sections) {
        let parsedSections = sections;
        if (typeof sections === "string") parsedSections = JSON.parse(sections);

        // Assign videos to lectures, order matches
        if (req.files && req.files.videos && Array.isArray(parsedSections)) {
          let videoFiles = req.files.videos;
          let videoIdx = 0;
          for (let section of parsedSections) {
            if (section.lectures && Array.isArray(section.lectures)) {
              for (let lecture of section.lectures) {
                if (videoIdx < videoFiles.length) {
                  lecture.videoUrl = `/uploads/course/videos/${videoFiles[videoIdx].filename}`;
                  videoIdx++;
                }
              }
            }
          }
        }
        course.sections = parsedSections;
      }

      // Thumbnail update
      if (req.files && req.files.thumbnail && req.files.thumbnail[0]) {
        if (course.thumbnail) {
          const oldPath = path.join(__dirname, '../../..', course.thumbnail);
          if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }
        course.thumbnail = `/uploads/course/thumbnails/${req.files.thumbnail[0].filename}`;
      }

      await course.save();
      res.json({ message: "Course updated successfully", course });
    } catch (error) {
      next(error);
    }
  }


  // Delete Course (delete thumbnail and all video files)
  async deleteCourse(req, res, next) {
    try {
      const course = await Course.findByIdAndDelete(req.params.id);
      if (!course) return res.status(404).json({ error: "Course not found" });
      // Delete thumbnail
      if (course.thumbnail) {
        const thumbPath = path.join(__dirname, '../../..', course.thumbnail);
        if (fs.existsSync(thumbPath)) {
          fs.unlinkSync(thumbPath);
        }
      }
      // Delete all video files in sections/lectures
      if (course.sections && Array.isArray(course.sections)) {
        course.sections.forEach(section => {
          if (section.lectures && Array.isArray(section.lectures)) {
            section.lectures.forEach(lecture => {
              if (lecture.videoUrl && lecture.videoUrl.startsWith('/uploads/course/videos/')) {
                const videoPath = path.join(__dirname, '../../..', lecture.videoUrl);
                if (fs.existsSync(videoPath)) {
                  fs.unlinkSync(videoPath);
                }
              }
            });
          }
        });
      }
      res.json({ message: "Course deleted successfully" });
    } catch (error) {
      next(error);
    }
  }

  // Upload Lecture Video (to a specific section)
  async uploadLectureVideo(req, res, next) {
    try {
      const course = await Course.findById(req.params.id);
      if (!course) return res.status(404).json({ error: "Course not found" });
      const { sectionIndex, lectureIndex } = req.body;
      // Validate section and lecture index
      if (
        sectionIndex === undefined ||
        lectureIndex === undefined ||
        !course.sections[sectionIndex] ||
        !course.sections[sectionIndex].lectures[lectureIndex]
      ) {
        return res.status(400).json({ message: "Invalid section or lecture index" });
      }
      // If a new video is uploaded, delete old video
      if (req.file && req.file.filename) {
        const lecture = course.sections[sectionIndex].lectures[lectureIndex];
        if (lecture.videoUrl && lecture.videoUrl.startsWith('/uploads/course/videos/')) {
          const oldVideoPath = path.join(__dirname, '../../..', lecture.videoUrl);
          if (fs.existsSync(oldVideoPath)) {
            fs.unlinkSync(oldVideoPath);
          }
        }
        lecture.videoUrl = `/uploads/course/videos/${req.file.filename}`;
        await course.save();
        return res.json({ message: "Lecture video uploaded successfully", course });
      }
      return res.status(400).json({ message: "No video file uploaded" });
    } catch (error) {
      next(error);
    }
  }

  // Enroll Student
  async enrollStudent(req, res, next) {
    try {
      const course = await Course.findById(req.params.id);
      if (!course) return res.status(404).json({ error: "Course not found" });
      // Prevent duplicate enrollment
      const alreadyEnrolled = course.enrolledStudents.some((s) =>
        s.equals(req.user._id)
      );
      if (!alreadyEnrolled) {
        course.enrolledStudents.push(req.user._id);
        await course.save();
      }
      res.json({ message: "Enrolled successfully", course });
    } catch (error) {
      next(error);
    }
  }

  // Rate a course
  async rateCourse(req, res, next) {
    try {
      const userId = req.user._id;
      const courseId = req.params.id;
      const { rating, review } = req.body; // Add review here

      if (!rating || rating < 1 || rating > 5) {
        return res.status(400).json({ message: "Rating must be between 1 and 5" });
      }

      const course = await Course.findById(courseId);
      if (!course) return res.status(404).json({ message: "Course not found" });

      // Ensure user is enrolled before rating
      const isEnrolled = course.enrolledStudents.some(s => s.equals(userId));
      if (!isEnrolled) {
        return res.status(403).json({ message: "Only enrolled students can rate this course" });
      }

      // Check if user already rated
      const existingRatingIndex = course.ratings.findIndex(r => r.user.equals(userId));

      if (existingRatingIndex > -1) {
        // Update existing rating and review
        course.ratings[existingRatingIndex].value = rating;
        course.ratings[existingRatingIndex].review = review || "";
      } else {
        // Add new rating and review
        course.ratings.push({ user: userId, value: rating, review: review || "" });
      }

      // Recalculate average and count
      const totalRatings = course.ratings.length;
      const sumRatings = course.ratings.reduce((sum, r) => sum + r.value, 0);
      course.rating.count = totalRatings;
      course.rating.average = (sumRatings / totalRatings).toFixed(2);

      await course.save();

      res.json({ message: "Rating and review submitted successfully", averageRating: course.rating.average, ratingCount: course.rating.count });
    } catch (error) {
      next(error);
    }
  }

  // Get all reviews for a course
  async getCourseReviews(req, res, next) {
    try {
      const courseId = req.params.id;
      const course = await Course.findById(courseId).populate('ratings.user', 'name profileImage');
      if (!course) return res.status(404).json({ error: "Course not found" });
      // Return ratings array (each with user info, rating value, and review)
      res.json({
        reviews: course.ratings.map(r => ({
          user: r.user,
          rating: r.value,
          review: r.review
        }))
      });
    } catch (error) {
      next(error);
    }
  }


}

module.exports = new CourseController();
