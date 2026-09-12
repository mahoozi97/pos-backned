const config = require("../config/config");

const globalErrorHandler = (error, req, res, next) => {
  const statusCode = error.statusCode || 500;
  console.log(error.message);
  console.log(error.stack);

  
  if (error.code === 11000) {
    const [key, value] = Object.entries(error.keyValue)[0];
    return res.status(400).json({
      status: statusCode,
      message: `${value} ${key} already taken`,
      errorStack: config.nodeEnv === "development" ? error.stack : "",
    });
  }

  return res.status(statusCode).json({
    status: statusCode,
    message: error.message,
    errorStack: config.nodeEnv === "development" ? error.stack : "",
  });
};

module.exports = globalErrorHandler;
