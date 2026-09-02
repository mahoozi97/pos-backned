const Order = require("../models/Order");
const mongoose = require("mongoose");
const orderValidation = require("../services/orderValidation");
const createHttpError = require("http-errors");
const tableService = require("../services/tableService");

const validateAndDraftOrder = async (req, res, next) => {
  try {
    const { amount, name, phoneNo, orderData, existingOrderId } = req.body;
    console.log("validate & Draft Order: ", req.body);

    orderValidation(amount, name, phoneNo);

    let foundTable = null;

    if (mongoose.Types.ObjectId.isValid(orderData.table)) {
      foundTable = await tableService(orderData.table, phoneNo);
    }

    let newOrder;
    if (existingOrderId || foundTable?.currentOrder) {
      const orderId = existingOrderId || foundTable.currentOrder;
      newOrder = await Order.findByIdAndUpdate(
        orderId,
        {
          customerDetails: orderData.customerDetails,
          orderStatus: orderData.orderStatus,
          paymentStatus: orderData.paymentStatus,
          bills: orderData.bills,
          items: orderData.items,
        },
        { returnDocument: "after" },
      );
      if (!newOrder) {
        const error = createHttpError(404, "Order not found for retry");
        return next(error);
      }
    } else {
      newOrder = await Order.create({
        customerDetails: orderData.customerDetails,
        orderStatus: orderData.orderStatus,
        paymentStatus: orderData.paymentStatus,
        bills: orderData.bills,
        items: orderData.items,
        table: orderData.table || undefined,
      });
    }

    if (foundTable) {
      foundTable.currentOrder = newOrder._id;
      await foundTable.save();
    }

    const metadata = {
      amount,
      name,
      phoneNo,
      orderId: newOrder._id.toString(),
      tableId: foundTable ? foundTable._id.toString() : "Takeaway",
    };

    console.log(metadata);
    req.metadata = metadata;
    next();
  } catch (error) {
    if (error.status) {
      return next(error);
    }

    console.error("Draft Order System Error:", error);
    const err = createHttpError(
      500,
      "An error occured, please try again later!",
    );
    next(err);
  }
};

module.exports = validateAndDraftOrder;
