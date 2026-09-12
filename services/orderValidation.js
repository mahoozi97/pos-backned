const createHttpError = require("http-errors");
const validator = require("validator");

const orderValidation = (name, phoneNo) => {
  if (!name || !phoneNo) {
    throw createHttpError(400, "Incomplete order details!");
  }

  if (!validator.isMobilePhone(phoneNo, "ar-BH")) {
    throw createHttpError(400, "Please enter a valid mobile number!");
  }
};

module.exports = orderValidation;
