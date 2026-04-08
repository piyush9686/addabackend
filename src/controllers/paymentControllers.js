import Razorpay from "razorpay";
import crypto from "crypto";
import dotenv from "dotenv";

import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

import { Product } from "../models/Product.js";
import { Order } from "../models/Order.js";
import { Cart } from "../models/Cart.js";

dotenv.config();

// ✅ INIT RAZORPAY
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});


// =======================================================
// ✅ CREATE PAYMENT ORDER
// =======================================================
export const createPaymentOrder = asyncHandler(async (req, res) => {

  const cart = await Cart.findOne({ user: req.user._id })
    .populate("items.product");

  if (!cart || cart.items.length === 0) {
    throw new ApiError(400, "Cart is empty");
  }

  // ✅ CALCULATE TOTAL
  const totalAmount = cart.items.reduce((acc, item) => {
    return acc + item.product.price * item.quantity;
  }, 0);

  // ✅ CREATE RAZORPAY ORDER
  const razorpayOrder = await razorpay.orders.create({
    amount: totalAmount * 100, // in paise
    currency: "INR",
    receipt: `receipt_${Date.now()}`
  });

  // ✅ PREPARE ORDER ITEMS
  const orderItems = cart.items.map(item => ({
    product: item.product._id,
    quantity: item.quantity,
    price: item.product.price
  }));

  // ✅ CREATE ORDER IN DB (PENDING)
  const newOrder = await Order.create({
    user: req.user._id,
    orderItems,
    shippingAddress: {},
    paymentMethod: "Razorpay",
    paymentStatus: "Pending",
    totalPrice: totalAmount,
    razorpayOrderId: razorpayOrder.id
  });

  return res.status(200).json({
    success: true,
    orderId: razorpayOrder.id,   // ✅ Razorpay order id
    amount: razorpayOrder.amount,
    key: process.env.RAZORPAY_KEY_ID,
    dbOrderId: newOrder._id      // ✅ DB order id
  });
});


// =======================================================
// ✅ VERIFY PAYMENT
// =======================================================
export const verifyPayment = asyncHandler(async (req, res) => {

  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    dbOrderId,
    shippingAddress
  } = req.body;



  // ❌ VALIDATION
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    throw new ApiError(400, "Missing payment details");
  }

  if (!dbOrderId) {
    throw new ApiError(400, "DB Order ID missing");
  }

  // ✅ SIGNATURE VERIFY
  const body = `${razorpay_order_id}|${razorpay_payment_id}`;

  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest("hex");

  console.log("EXPECTED:", expectedSignature);
  console.log("RECEIVED:", razorpay_signature);

  if (expectedSignature !== razorpay_signature) {
    throw new ApiError(400, "Payment verification failed ❌");
  }

  // ✅ FIND ORDER
  const order = await Order.findById(dbOrderId);
  
  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  // ✅ EXTRA SAFETY CHECK
  if (order.razorpayOrderId !== razorpay_order_id) {
    throw new ApiError(400, "Order mismatch detected");
  }

  // ✅ UPDATE ORDER
  order.paymentStatus = "Paid";
  order.orderStatus = "Confirmed";
  order.razorpayPaymentId = razorpay_payment_id;
  order.shippingAddress = shippingAddress;

  await order.save();

  // ✅ UPDATE STOCK
  for (const item of order.orderItems) {
    const product = await Product.findById(item.product);

    if (product) {
      product.stock -= item.quantity;
      await product.save();
    }
  }

  // ✅ CLEAR CART
  await Cart.findOneAndUpdate(
    { user: req.user._id },
    { items: [] }
  );

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        orderId: order._id,
        razorpay_order_id,
        razorpay_payment_id
      },
      "Payment verified & order placed successfully 🎉"
    )
  );
});