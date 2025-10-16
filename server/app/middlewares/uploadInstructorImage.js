const multer = require("multer");
const fs = require("fs");
const path = require("path");

// storage setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Store files in server/uploads/instructors
    const uploadPath = path.join(__dirname, "../../uploads/instructors");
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


// file filter for images
const imageFileFilter = (req, file, cb) => {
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

// file filter for PDF id proof
const pdfFileFilter = (req, file, cb) => {
  if (file.mimetype === "application/pdf") {
    cb(null, true);
  } else {
    cb(new Error("Only .pdf files are allowed for ID proof!"), false);
  }
};

const uploadInstructorImage = multer({ storage, fileFilter: imageFileFilter });
const uploadInstructorIdProof = multer({ storage, fileFilter: pdfFileFilter });

module.exports = {
  uploadInstructorImage,
  uploadInstructorIdProof
};
