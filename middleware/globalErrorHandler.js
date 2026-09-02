const config = require("../config/config");

const globalErrorHandler = (error, req, res, next) => {
  const statusCode = error.statusCode || 500;
  console.log(error.message);
  console.log(error.stack);
  return res.status(statusCode).json({
    status: statusCode,
    message: error.message,
    errorStack: config.nodeEnv === "development" ? error.stack : "",
  });
};

module.exports = globalErrorHandler;
