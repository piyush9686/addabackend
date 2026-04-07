// addtocard
// getusercard
// removercard
// clearcard

import {Cart} from "../models/Cart.js"
import {Product} from "../models/Product.js"
import { asyncHandler } from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js";


export const addToCart = asyncHandler(async (req, res) => {

  const { productId, quantity } = req.body;
  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, "Product not found");
  }
  let cart = await Cart.findOne({ user: req.user._id });
  // create cart if not exists
  if (!cart) {
    cart = await Cart.create({
      user: req.user._id,
      items: []
    });
  }

  // check if product already exists in cart
  const existingItem = cart.items.find(
    item => item.product.toString() === productId
  );

  if (existingItem) {
    existingItem.quantity += quantity || 1;
  } else {
    cart.items.push({
      product: productId,
      quantity: quantity || 1
    });
  }

  await cart.save();

  return res.status(200).json(
    new ApiResponse(200, cart, "Product added to cart")
  );
});

// Get logged in user cart
export const getUserCart = asyncHandler(async (req, res) => {

  const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");

  return res.status(200).json(
    new ApiResponse(200, cart, "User cart fetched successfully")
  );
});


// Remove item from cart
export const removeFromCart = asyncHandler(async (req, res) => {

  console.log("USER:", req.user);
  console.log("PARAM:", req.params);

const { id: productId } = req.params;

  const cart = await Cart.findOne({ user: req.user._id });

  console.log("CART:", cart);

  if (!cart) {
    throw new ApiError(404, "Cart not found");
  }

  const itemIndex = cart.items.findIndex(
    (item) => item.product.toString() === productId
  );
  console.log("INDEX:", itemIndex);

  if (itemIndex === -1) {
    throw new ApiError(404, "Item not found");
  }

  if (cart.items[itemIndex].quantity > 1) {
    cart.items[itemIndex].quantity -= 1;
  } else {
    cart.items.splice(itemIndex, 1);
  }

  await cart.save();

  return res.status(200).json(
    new ApiResponse(200, cart, "Cart updated")
  );
});


// Clear entire cart
export const clearCart = asyncHandler(async (req, res) => {

  await Cart.deleteMany({ user: req.user._id });

  return res.status(200).json(
    new ApiResponse(200, {}, "Cart cleared successfully")
  );
});

