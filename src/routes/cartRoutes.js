import express from "express";
import {
  addToCart,
  getUserCart,
  removeFromCart,
  clearCart
} from "../controllers/cartControllers.js";

import { verifyJWT} from "../middleware/authMiddleware.js"
const router = express.Router();

router.post("/add",verifyJWT, addToCart);
router.get("/",verifyJWT, getUserCart);
router.delete("/:id",verifyJWT, removeFromCart);
router.delete("/clear",verifyJWT, clearCart);

export default router;