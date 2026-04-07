// import multer from "multer";

// const storage = multer.diskStorage({
//   destination: function (req, file, cb) {
//     cb(null, "../uploads/productImage");
//   },
//   filename: function (req, file, cb) {
    
//     cb(null, file.originalname);
//   }
// }) 

// export const upload = multer({ 
//     storage, 
// });

import multer from "multer";
import path from "path";
import fs from "fs";

// 1. Local storage for temporary file
const uploadPath = path.join("uploads", "products");
if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

// 2. Validate file type
const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png/;
  const extname = allowed.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowed.test(file.mimetype);
  if (extname && mimetype) cb(null, true);
  else cb(new Error("Only images (jpg, jpeg, png) are allowed"));
};

// 3. Multer instance
const upload = multer({ storage, fileFilter });

export default upload;