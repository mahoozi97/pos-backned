const validator = require("validator");
const Order = require("../models/Order");
const Table = require("../models/Table");

const validateAndDraftOrder = async (req, res, next) => {
  try {
    const { amount, name, phoneNo, orderData, existingOrderId } = req.body;
    console.log("Create Order Body: ", req.body);

    if (!amount || !name || !orderData) {
      const error = createHttpError(400, "Incomplete order details!");
      return next(error);
    }

    if (phoneNo && !validator.isMobilePhone(phoneNo, "ar-BH")) {
      const error = createHttpError(400, "Please enter a valid mobile number!");
      return next(error);
    }

    if (typeof amount !== "number" || isNaN(amount) || amount <= 0) {
      const error = createHttpError(400, "Please enter a valid amount!");
      return next(error);
    }

    let foundTable = null;

    if (orderData.table) {
      foundTable = await Table.findOne({
        _id: orderData.table,
        status: { $in: ["Available", "Pending"] },
      }).populate({
        path: "currentOrder",
        select: "customerDetails",
      });

      if (!foundTable) {
        const error = createHttpError(404, "Table not found or booked");
        return next(error);
      }

      if (
        foundTable.status === "Pending" &&
        foundTable.currentOrder?.customerDetails?.name !== name
      ) {
        const error = createHttpError(
          400,
          "This Table is pending to other customer!",
        );
        return next(error);
      }

      foundTable.status = "Pending";
      await foundTable.save();
    }

    let newOrder;
    if (existingOrderId || foundTable.currentOrder) {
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

    req.metadata = metadata;
    next();
  } catch (error) {
    const err = createHttpError(
      500,
      "Failed to prepare order details. Please try again.",
    );
    next(err);
  }
};

module.exports = validateAndDraftOrder;
