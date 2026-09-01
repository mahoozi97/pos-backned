const axios = require("axios");
const config = require("../config/config");
const createHttpError = require("http-errors");
const validator = require("validator");
const Payment = require("../models/Payment");
const Order = require("../models/Order");
const Table = require("../models/Table");
const mongoose = require("mongoose");

const createOrder = async (req, res, next) => {
  try {
    const { amount, firstName, phoneNo, orderData, existingOrderId } = req.body;
    console.log("Create Order Body: ", req.body);

    if (!amount || !firstName || !orderData) {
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
        foundTable.currentOrder?.customerDetails?.name !== firstName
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

    const response = await axios.post(
      "https://api.tap.company/v2/charges",
      {
        amount: amount,
        currency: "BHD",
        save_card: false,
        customer: {
          first_name: firstName,
          phone: { country_code: "973", number: phoneNo },
        },
        metadata: {
          orderId: newOrder._id.toString(),
          tableId: foundTable ? foundTable._id.toString() : "Takeaway",
        },
        source: {
          // payment methods
          // Options -> src_card - src_apple_pay
          id: "src_all",
        },
        redirect: {
          url: `${config.clientUrl}/payment-status`,
        },
        //WEBHOOK
        // development -> ngrok http 3000
        //Production: Public server url
        post: {
          url: `${config.ngrokUrl}/api/payment/webhook`,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${config.tapSecretKey}`,
          Accept: "application/json",
        },
      },
    );

    res.status(200).json({ payment_url: response.data.transaction.url });
  } catch (error) {
    next(error);
  }
};

const verifyOrder = async (req, res, next) => {
  try {
    const { tap_id } = req.body;

    if (!tap_id) {
      const error = createHttpError(400, "Tap ID is required!");
      return next(error);
    }

    const response = await axios.get(
      `https://api.tap.company/v2/charges/${tap_id}`,
      {
        headers: {
          Authorization: `Bearer ${config.tapSecretKey}`, // sk_test_...
          Accept: "application/json",
        },
      },
    );

    const charge = response.data;
    console.log("Verify Order Charge: ", charge);

    // Extract IDs sent in metadata
    const orderId = charge.metadata?.orderId;
    const tableId = charge.metadata?.tableId;

    if (!orderId) {
      return next(createHttpError(400, "Order ID missing from metadata."));
    }

    // 2. Search for the order in your database
    const foundOrder = await Order.findById(orderId);
    if (!foundOrder) {
      return next(createHttpError(404, "Order not found."));
    }

    // if webhook already updated!
    if (foundOrder.paymentStatus === "PAID") {
      return res.status(200).json({
        success: true,
        message: "Payment verified (already processed)",
        orderId: foundOrder._id,
      });
    }

    // CAPTURED -> SUCCESS
    if (charge.status === "CAPTURED") {
      foundOrder.paymentStatus = "PAID";
      foundOrder.orderStatus = "In Progress";
      await foundOrder.save();
      if (tableId) {
        await Table.findByIdAndUpdate(tableId, { status: "Booked" });
      }

      // $setOnInsert: only set these fields if a new document is being created (prevents overwriting existing payment records + avoids duplicates on upsert)
      await Payment.findOneAndUpdate(
        { paymentId: charge.id },
        {
          $setOnInsert: {
            paymentId: charge.id,
            orderId: charge.order?.id,
            amount: charge.amount,
            currency: charge.currency,
            status: charge.status,
            method: charge.source?.payment_method,
            email: charge.customer?.email,
            contact: charge.customer?.phone?.number,
            restaurantOrderId: foundOrder._id,
          },
        },
        { upsert: true, new: true },
      );

      res.status(200).json({
        success: true,
        message: "Payment Verified",
        orderId: charge.reference?.order,
      });
    } else {
      if (charge.metadata.tableId && charge.metadata.tableId !== "Takeaway") {
        const foundTable = await Table.findById(charge.metadata.tableId);
        if (foundTable) {
          foundTable.status = "Available";
          foundTable.currentOrder = null;
          await foundTable.save();
        }
      }

      // Payment failed, declined, or in processing
      res.status(400).json({
        success: false,
        status: charge.status,
        message: "Payment not completed or failed.",
      });
    }
  } catch (error) {
    next(error);
  }
};

const tapWebhook = async (req, res, next) => {
  try {
    // 1. Respond to Tap immediately to prevent retries
    res.status(200).send("Webhook received");

    const tapEvent = req.body;
    console.log("Webhook Tap Event: ", tapEvent);
    const eventId = tapEvent?.id; // e.g., "chg_TS02A..."

    // If there is no ID, it's a fake/invalid request
    if (!eventId) return;

    // 2. SECURITY VERIFICATION: Reverse Lookup
    // Fetch the real charge data directly from Tap Payments using your Secret Key.
    // If the eventId was faked by a hacker, this API call will fail.
    const tapResponse = await axios.get(
      `https://api.tap.company/v2/charges/${eventId}`,
      {
        headers: {
          Authorization: `Bearer ${config.tapSecretKey}`,
          Accept: "application/json",
        },
      },
    );

    // 3. Extract the SECURE data directly from Tap's response (ignore req.body)
    const secureCharge = tapResponse.data;
    const secureStatus = secureCharge.status;
    const orderId = secureCharge.metadata?.orderId;

    if (!orderId) return;

    // 4. Search for the order in the database
    const foundOrder = await Order.findById(orderId);
    if (!foundOrder) return;

    // Prevent duplicates
    if (
      foundOrder.paymentStatus === "PAID" &&
      foundOrder.orderStatus === "In Progress"
    )
      return;

    // 5. Update data based on the SECURE payment status
    if (secureStatus === "CAPTURED") {
      foundOrder.orderStatus = "In Progress";
      foundOrder.paymentStatus = "PAID";

      // If there is a table (Dine-in), update it here
      if (mongoose.Types.ObjectId.isValid(foundOrder.table)) {
        await Table.findByIdAndUpdate(foundOrder.table, { status: "Booked" });
      }

      // $setOnInsert: only set these fields if a new document is being created (prevents overwriting existing payment records + avoids duplicates on upsert)
      await Payment.findOneAndUpdate(
        { paymentId: secureCharge.id },
        {
          $setOnInsert: {
            paymentId: secureCharge.id,
            orderId: secureCharge.order?.id,
            amount: secureCharge.amount,
            currency: secureCharge.currency,
            status: secureCharge.status,
            method: secureCharge.source?.payment_method,
            email: secureCharge.customer?.email,
            contact: secureCharge.customer?.phone?.number,
            restaurantOrderId: foundOrder._id,
          },
        },
        { upsert: true, new: true },
      );
    } else if (
      secureStatus === "DECLINED" ||
      secureStatus === "FAILED" ||
      secureStatus === "CANCELLED"
    ) {
      foundOrder.paymentStatus = "FAILED";

      // Release table reservation
      if (mongoose.Types.ObjectId.isValid(foundOrder.table)) {
        await Table.findByIdAndUpdate(foundOrder.table, {
          status: "Available",
          currentOrder: null,
        });
      }
    }

    await foundOrder.save();
    console.log(
      `Webhook Verified & Processed: Order ${orderId} is now ${secureStatus}`,
    );
  } catch (error) {
    // If the Axios request fails, it means the ID was fake or Tap is down.
    console.error(
      "Webhook Security Error (Invalid ID or Network):",
      error.message,
    );
  }
};

// Example: Charging a saved card
const chargeSavedCard = async (req, res, next) => {
  try {
    // 1. Fetch these from YOUR database for the logged-in user
    const userTapCustomerId = "card_TS46A926912OmeJ29Hc7u408";
    const userTapCardId = "cus_TS06A2720260912a4TJ2908827";

    const response = await axios.post(
      "https://api.tap.company/v2/charges",
      {
        amount: 500,
        currency: "BHD",
        customer: {
          id: userTapCustomerId, // Replace raw details with the Customer ID
        },
        source: {
          id: userTapCardId, // Replace "src_all" with the Card ID
        },
        redirect: {
          url: `${config.clientUrl}/payment-status`,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${config.tapSecretKey}`,
          Accept: "application/json",
        },
      },
    );

    // Tap might still return a URL if 3D Secure (OTP) is required by the bank
    res.status(200).json({ payment_url: response.data.transaction.url });
  } catch (error) {
    next(error);
  }
};

module.exports = { createOrder, verifyOrder, tapWebhook, chargeSavedCard };

// goSellSDK
