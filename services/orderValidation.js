const validator = require("validator");

const orderValidation = (amount, name, phoneNo) => {
  if (!amount || !name || !phoneNo) {
    throw createHttpError(400, "Incomplete order details!");
  }

  if (!validator.isMobilePhone(phoneNo, "ar-BH")) {
    throw createHttpError(400, "Please enter a valid mobile number!");
  }

  if (typeof amount !== "number" || isNaN(amount) || amount <= 0) {
    throw createHttpError(400, "Please enter a valid amount!");
  }
};

module.exports = orderValidation;
