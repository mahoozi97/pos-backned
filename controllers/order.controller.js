const createHttpError = require("http-errors");
const Order = require("../models/Order");
const mongoose = require("mongoose");

const addOrder = async (req, res, next) => {
  try {
    const {
      customerDetails,
      orderStatus,
      paymentStatus,
      bills,
      items,
      table,
      paymentMethod,
    } = req.body.orderData;

    if (
      !customerDetails ||
      !orderStatus ||
      !bills ||
      !items ||
      !paymentStatus ||
      !paymentMethod
    ) {
      const error = createHttpError(400, "All order data required!");
      return next(error);
    }

    const newOrder = await Order.create({
      customerDetails,
      orderStatus,
      paymentStatus,
      bills,
      items,
      table,
      paymentMethod,
    });

    console.log("✅ Order created!", newOrder);
    res
      .status(201)
      .json({ success: true, message: "Order created!", data: newOrder });
  } catch (error) {
    next(error);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const { orderId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      const error = createHttpError(404, "Invalid order id!");
      return next(error);
    }

    const order = await Order.findById(orderId);

    if (!order) {
      const error = createHttpError(404, "Order not found!");
      return next(error);
    }

    console.log("✅ fetched order: ", order);
    res.status(200).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

const getOrders = async (req, res, next) => {
  try {
    const { status } = req.query;

    let filter = {};

    if (status) {
      filter.status = status;
    }

    const orders = await Order.find(filter).populate("table");

    if (!orders) {
      const error = createHttpError(404, "Orders not found!");
      return next(error);
    }

    console.log("✅ fetched orders: ", orders);
    res.status(200).json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

const updateOrder = async (req, res, next) => {
  try {
    const { orderStatus } = req.body;
    const { orderId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      const error = createHttpError(404, "Invalid order id!");
      return next(error);
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      orderId,
      { orderStatus },
      { returnDocument: "after" },
    );

    if (!updatedOrder) {
      const error = createHttpError(404, "Order not found!");
      return next(error);
    }

    console.log("✅ Order updated!");
    res
      .status(200)
      .json({ success: true, message: "Order updated!", data: updatedOrder });
  } catch (error) {
    next(error);
  }
};

module.exports = { addOrder, getOrderById, getOrders, updateOrder };
