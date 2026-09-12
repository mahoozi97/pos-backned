const mongoose = require("mongoose");
const { roundToThree } = require("../services/utils");

const itemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      minLength: 3,
      unique: true,
      trim: true,
    },
    price: { type: Number, required: true, set: roundToThree },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
  },
  { timestamps: true },
);

const Item = mongoose.model("Item", itemSchema);
module.exports = Item;
