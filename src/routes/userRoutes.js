import express from "express";
import {
  getUserProfile,
  updateUserProfile,
  getAllUsers,
  deleteUser
} from "../controllers/userControllers.js";

import { verifyJWT } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

router.get("/profile", verifyJWT, getUserProfile);
router.put("/profile", verifyJWT, updateUserProfile);

router.get("/", verifyJWT, adminOnly, getAllUsers);
router.delete("/:id", verifyJWT, adminOnly, deleteUser);

export default router;