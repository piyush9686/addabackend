import {Order} from "../models/Order.js";
import {Cart} from "../models/Cart.js";
import {Product} from "../models/Product.js";
import {asyncHandler} from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js";
import {ApiResponse} from "../utils/ApiResponse.js";


// Create Order
export const createOrder = asyncHandler(async (req, res) => {

  const { shippingAddress, paymentMethod } = req.body;
  console.log(req.body)
  const cart = await Cart.findOne({ user: req.user._id })
    .populate("items.product");

  if (!cart || cart.items.length === 0) {
    throw new ApiError(400, "Cart is empty");
  }

  // ✅ calculate total
  const totalPrice = cart.items.reduce((acc, item) => {
    return acc + item.product.price * item.quantity;
  }, 0);

  // ✅ format order items
  const orderItems = cart.items.map((item) => ({
    product: item.product._id,
    quantity: item.quantity,
    price: item.product.price
  }));

  // ✅ create order
  const order = await Order.create({
    user: req.user._id,
    orderItems,
    shippingAddress,
    paymentMethod,
    totalPrice,
  });

  // ✅ UPDATE STOCK (VERY IMPORTANT 🔥)
  for (const item of cart.items) {
    const product = await Product.findById(item.product._id);

    if (product) {
      product.stock -= item.quantity;
      await product.save();
    }
  }

  // ✅ CLEAR CART (better than delete)
  cart.items = [];
  await cart.save();

  return res.status(201).json(
    new ApiResponse(201, order, "Order placed successfully")
  );
});

// Get logged-in user's orders
export const getMyOrders = asyncHandler(async (req, res) => {

  const orders = await Order.find({ user: req.user._id })
    .populate("orderItems.product")
    .sort({ createdAt: -1 }); // ✅ latest first
  return res.status(200).json(
    new ApiResponse(200, orders, "User orders fetched successfully")
  );
});
// Get order by ID
export const getOrderById = asyncHandler(async (req, res) => {

  const order = await Order.findById(req.params.id)
    .populate("orderItems.product")
    .populate("user", "name email");

  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  return res.status(200).json(
    new ApiResponse(200, order, "Order fetched successfully")
  );

});


// Admin: Get all orders
export const getAllOrders = asyncHandler(async (req, res) => {

  const orders = await Order.find()
    .populate("user", "name email")
    .populate("orderItems.product")
    .sort({ createdAt: -1 });

  return res.status(200).json(
    new ApiResponse(200, orders, "All orders fetched successfully")
  );
});


// Admin: Update order status
export const updateOrderStatus = asyncHandler(async (req, res) => {

  const { orderStatus } = req.body;

  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  // ✅ validate status
  const validStatus = ["Placed", "Shipped", "Delivered"];

  if (!validStatus.includes(orderStatus)) {
    throw new ApiError(400, "Invalid status");
  }
  order.orderStatus=orderStatus

  await order.save();

  return res.status(200).json(
    new ApiResponse(200, order, "Order status updated successfully")
  );
});