const mongoose = require("mongoose");
const { roundToThree } = require("../services/utils");

const paymentSchema = new mongoose.Schema(
  {
    paymentId: {
      type: String,
      required: true,
      unique: true,
    },
    orderId: String,
    amount: {type: Number, set: roundToThree},
    currency: String,
    status: String,
    method: String,
    email: String,
    contact: String,
    restaurantOrderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
    },
  },
  { timestamps: true },
);

const Payment = mongoose.model("Payment", paymentSchema);
module.exports = Payment;
