const multer = require("multer");
const path = require("path");
const fs = require("fs");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === "thumbnail") {
      const uploadPath = path.join(__dirname, "../../uploads/course/thumbnails");
      if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath, { recursive: true });
      cb(null, uploadPath);
    } else if (file.fieldname === "videos") {
      const uploadPath = path.join(__dirname, "../../uploads/course/videos");
      if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath, { recursive: true });
      cb(null, uploadPath);
    } else {
      cb(new Error("Invalid fieldname"), null);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});


const fileFilter = (req, file, cb) => {
  // Thumbnail or video?
  if (file.fieldname === "thumbnail") {
    const allowedThumb = [".jpeg", ".jpg", ".png"];
    const ext = path.extname(file.originalname).toLowerCase();
    const allowedMime = ["image/jpeg", "image/png", "image/jpg"];
    if (allowedThumb.includes(ext) && allowedMime.includes(file.mimetype)) return cb(null, true);
    return cb(new Error("Only .jpeg, .jpg, and .png files are allowed for thumbnail!"));
  }
  if (file.fieldname === "videos") {
    const allowedExt = /mp4|mov|mkv|avi/;
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedExt.test(ext) && file.mimetype.startsWith("video/")) return cb(null, true);
    return cb(new Error("Only video files (.mp4, .mov, .mkv, .avi) are allowed!"));
  }
  cb(new Error("Invalid fieldname"));
};

const uploadCourseMedia = multer({
  storage,
  fileFilter,
  limits: { fileSize: 1024 * 1024 * 1024 }
}).fields([
  { name: 'thumbnail', maxCount: 1 },
  { name: 'videos', maxCount: 20 }
]);


module.exports = { uploadCourseMedia };
