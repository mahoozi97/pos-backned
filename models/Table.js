const mongoose = require("mongoose");

const tableSchema = new mongoose.Schema(
  {
    tableNo: { type: Number, required: true, unique: true },
    seats: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      default: "Available",
    },
    currentOrder: { type: mongoose.Schema.Types.ObjectId, ref: "Order" },
  },
  { timestamps: true },
);

const Table = mongoose.model("Table", tableSchema);

module.exports = Table;
