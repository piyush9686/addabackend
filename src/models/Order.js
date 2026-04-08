import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    orderItems: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product"
        },

        quantity: Number,

        price: Number
      }
    ],

    shippingAddress: {
      address: String,
      city: String,
      postalCode: String,
      country: String
    },

    paymentMethod: {
      type: String,
      enum: ["Razorpay", "COD"],
      default: "COD"
    },

    paymentStatus: {
      type: String,
      default: "Pending"
    },

    totalPrice: {
      type: Number,
      required: true
    },

    orderStatus: {
      type: String,
      default: "Processing"
    },
    razorpayOrderId: String,
    razorpayPaymentId: String
  },
  { timestamps: true }
);

export const Order = mongoose.model("Order", orderSchema);