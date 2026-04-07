import express from "express";
import {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus
} from "../controllers/orderControllers.js";

import { verifyJWT } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";


const router = express.Router();

router.post("/", verifyJWT, createOrder);
router.get("/my", verifyJWT, getMyOrders);
router.get("/:id", verifyJWT, getOrderById);

router.get("/", verifyJWT, adminOnly, getAllOrders);
router.put("/:id", verifyJWT, adminOnly, updateOrderStatus);

export default router;