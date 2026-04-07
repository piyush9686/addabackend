import Razorpay from "razorpay";
import crypto from "crypto";
import {asyncHandler} from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js";
import {ApiResponse} from "../utils/ApiResponse.js";
import dotenv from "dotenv"
dotenv.config()


// initialize razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});


// Create Razorpay Order

import { Cart } from "../models/Cart.js";




export const createPaymentOrder = asyncHandler(async (req, res) => {

  // ✅ GET USER CART
  const cart = await Cart.findOne({ user: req.user._id })
    .populate("items.product");

  if (!cart || cart.items.length === 0) {
    throw new ApiError(400, "Cart is empty");
  }

  // ✅ CALCULATE TOTAL AMOUNT
  const totalAmount = cart.items.reduce((acc, item) => {
    return acc + item.product.price * item.quantity;
  }, 0);

  // Razorpay works in paise
  const options = {
    amount: totalAmount * 100,
    currency: "INR",
    receipt: `receipt_${Date.now()}`,
  };

  const order = await razorpay.orders.create(options);

  return res.status(200).json({
    orderId: order.id,
    amount: order.amount,
    key: process.env.RAZORPAY_KEY_ID,
  });
});


// Verify Payment
export const verifyPayment = asyncHandler(async (req, res) => {

  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature
  } = req.body;

  const body = razorpay_order_id + "|" + razorpay_payment_id;

  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(body.toString())
    .digest("hex");

  if (expectedSignature !== razorpay_signature) {
    throw new ApiError(400, "Payment verification failed");
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        razorpay_order_id,
        razorpay_payment_id
      },
      "Payment verified successfully"
    )
  );

});