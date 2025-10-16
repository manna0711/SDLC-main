const multer = require("multer");
const fs = require("fs");
const path = require("path");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Save to server/uploads/course/thumbnails
    const uploadPath = path.join(__dirname, "../../uploads/course/thumbnails");
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  const allowedExt = [".jpeg", ".jpg", ".png"];
  const ext = path.extname(file.originalname).toLowerCase();
  const allowedMime = ["image/jpeg", "image/png", "image/jpg"];
  if (allowedExt.includes(ext) && allowedMime.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only .jpeg, .jpg, and .png files are allowed!"), false);
  }
};

const uploadCourseThumbnail = multer({ storage, fileFilter });
module.exports = uploadCourseThumbnail;
