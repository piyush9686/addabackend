import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product"
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    rating: {
      type: Number,
      required: true
    },

    comment: {
      type: String
    }
  },
  { timestamps: true }
);

export const Review = mongoose.model("Review", reviewSchema);