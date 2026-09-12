const Item = require("../models/Item");
const Order = require("../models/Order");
const { roundToThree } = require("./utils");

const createOrderService = async (orderData, _id) => {
  const {
    customerDetails,
    items,
    table,
    paymentMethod,
    orderStatus,
    paymentStatus,
  } = orderData;

  if (!customerDetails || !items || items.length === 0) {
    throw new Error("Required order data missing!");
  }

  let calculatedTotal = 0;
  const verifiedItems = [];

  for (const cartItem of items) {
    const itemDoc = await Item.findById(cartItem._id);
    if (!itemDoc) throw new Error(`Item not found in database.`);

    const lineTotal = itemDoc.price * cartItem.quantity;
    calculatedTotal += lineTotal;

    verifiedItems.push({
      _id: itemDoc._id,
      name: itemDoc.name,
      pricePerQuantity: roundToThree(itemDoc.price),
      quantity: cartItem.quantity,
      price: roundToThree(lineTotal),
    });
  }

  const tax = calculatedTotal * 0.1; // 10%
  const totalWithTax = calculatedTotal + tax;

  // Prepare the order payload securely
  const orderPayload = {
    customerDetails,
    orderStatus: orderStatus || "PENDING",
    paymentStatus: paymentStatus || "PENDING",
    bills: {
      total: roundToThree(calculatedTotal),
      tax: roundToThree(tax),
      totalWithTax: roundToThree(totalWithTax),
    },
    items: verifiedItems,
    table,
    paymentMethod,
  };

  let processedOrder;

  if (_id) {
    // If an ID is provided: Update existing or Create if not found (Upsert)
    processedOrder = await Order.findByIdAndUpdate(
      _id,
      { $set: orderPayload },
      { 
        new: true, // Returns the newly updated document instead of the old one
        upsert: true, // Creates the document if it doesn't exist
        setDefaultsOnInsert: true // Applies default Schema values if creating new
      }
    );
  } else {
    // If no ID is provided: Just create a normal new order
    processedOrder = await Order.create(orderPayload);
  }

  return processedOrder;
};

module.exports = { createOrderService };



// const Item = require("../models/Item");
// const Order = require("../models/Order");
// const { roundToThree } = require("./utils");

// const createOrderService = async (orderData) => {
//   const {
//     customerDetails,
//     items,
//     table,
//     paymentMethod,
//     orderStatus,
//     paymentStatus,
//   } = orderData;

//   if (!customerDetails || !items || items.length === 0 || !paymentMethod) {
//     throw new Error("Required order data missing!"); // Throw standard errors
//   }

//   let calculatedTotal = 0;
//   const verifiedItems = [];

//   for (const cartItem of items) {
//     const itemDoc = await Item.findById(cartItem._id);
//     if (!itemDoc) throw new Error(`Item not found in database.`);

//     const lineTotal = itemDoc.price * cartItem.quantity;
//     calculatedTotal += lineTotal;

//     verifiedItems.push({
//       _id: itemDoc._id,
//       name: itemDoc.name,
//       pricePerQuantity: roundToThree(itemDoc.price),
//       quantity: cartItem.quantity,
//       price: roundToThree(lineTotal),
//     });
//   }

//   const tax = calculatedTotal * 0.1; // 10%
//   const totalWithTax = calculatedTotal + tax;

//   // Create and return the order
//   const newOrder = await Order.create({
//     customerDetails,
//     orderStatus: orderStatus || "PENDING",
//     paymentStatus: paymentStatus || "PENDING",
//     bills: {
//       total: roundToThree(calculatedTotal),
//       tax: roundToThree(tax),
//       totalWithTax: roundToThree(totalWithTax),
//     },
//     items: verifiedItems,
//     table,
//     paymentMethod,
//   });

//   return newOrder;
// };

// module.exports = { createOrderService };
