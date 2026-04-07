import {User} from "../models/User.js";
import {asyncHandler} from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js";
import {ApiResponse} from "../utils/ApiResponse.js";


// Get logged in user profile
export const getUserProfile = asyncHandler(async (req, res) => {

  const user = await User.findById(req.user._id)
    .select("-password -refreshToken");

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return res.status(200).json(
    new ApiResponse(200, user, "User profile fetched successfully")
  );

});


// Update user profile
export const updateUserProfile = asyncHandler(async (req, res) => {

  const user = await User.findById(req.user._id);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  user.name = req.body.name || user.name;
  user.email = req.body.email || user.email;

  const updatedUser = await user.save();

  return res.status(200).json(
    new ApiResponse(200, updatedUser, "User profile updated successfully")
  );

});


// Admin: get all users
export const getAllUsers = asyncHandler(async (req, res) => {

  const users = await User.find()
    .select("-password -refreshToken");

  return res.status(200).json(
    new ApiResponse(200, users, "All users fetched successfully")
  );

});


// Admin: delete user
export const deleteUser = asyncHandler(async (req, res) => {

  const user = await User.findById(req.params.id);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  await user.deleteOne();

  return res.status(200).json(
    new ApiResponse(200, {}, "User deleted successfully")
  );

});