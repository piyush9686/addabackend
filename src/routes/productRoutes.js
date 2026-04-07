import express from "express";
import {
  addProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct
} from "../controllers/productControllers.js";

import { verifyJWT} from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/", getAllProducts);
router.get("/:id", getProductById);

router.post("/", verifyJWT, adminOnly,upload.array("images", 5),addProduct);
router.put("/:id", verifyJWT, adminOnly, updateProduct);
router.delete("/:id", verifyJWT, adminOnly, deleteProduct);

export default router;