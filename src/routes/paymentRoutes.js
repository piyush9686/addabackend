import express from "express";
import {
  createPaymentOrder,
  verifyPayment
} from "../controllers/paymentControllers.js";

import {  verifyJWT } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/create-order", verifyJWT,createPaymentOrder);
router.post("/verify-payment", verifyJWT, verifyPayment);

export default router;