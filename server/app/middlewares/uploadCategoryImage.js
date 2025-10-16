const multer = require("multer");
const fs = require("fs");
const path = require("path");

// storage setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Save to server/uploads/categories
    const uploadPath = path.join(__dirname, "../../uploads/categories");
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

// file filter
const fileFilter = (req, file, cb) => {
  if (
    file.mimetype === "image/jpeg" ||
    file.mimetype === "image/png" ||
    file.mimetype === "image/jpg"
  ) {
    cb(null, true);
  } else {
    cb(new Error("Only .jpg, .jpeg and .png files are allowed!"), false);
  }
};

const uploadCategoryImage = multer({ storage, fileFilter });

module.exports = uploadCategoryImage;
