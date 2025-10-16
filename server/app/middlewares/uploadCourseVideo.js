// middlewares/uploadCourseVideo.js
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Save to server/uploads/course/videos
    const uploadPath = path.join(__dirname, "../../uploads/course/videos");
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  const allowedExt = /mp4|mov|mkv|avi/;
  const ext = path.extname(file.originalname).toLowerCase();
  const mime = file.mimetype;

  if (allowedExt.test(ext) && mime.startsWith("video/")) {
    cb(null, true);
  } else {
    cb(new Error("Only video files (.mp4, .mov, .mkv, .avi) are allowed!"));
  }
};

const uploadCourseVideo = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 1024 * 1024 * 1024, // 1GB max
  },
});

// ✅ Multer error handler middleware
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    // Multer-specific errors
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ error: "Video file is too large! Max size is 1GB." });
    }
    return res.status(400).json({ error: err.message });
  } else if (err) {
    // Custom errors (like fileFilter rejection)
    return res.status(400).json({ error: err.message });
  }
  next();
};

module.exports = { uploadCourseVideo, handleMulterError };
