const jwt = require("jsonwebtoken");
const config = require("../config/config");
const createHttpError = require("http-errors");
const User = require("../models/User");

const verifyToken = async (req, res, next) => {
  try {
    const { accessToken } = req.cookies;

    if (!accessToken) {
      const error = createHttpError(401, "Access Denied. No token provided");
      return next(error);
    }

    const decodeToken = jwt.verify(accessToken, config.jwtSecretKey);

    const user = await User.findById(decodeToken._id).select("-password");

    if (!user) {
      const error = createHttpError(401, "User not exist!");
      return next(error);
    }

    req.user = user;
    next();
  } catch (err) {
    const error = createHttpError(401, "Invalid token!");
    next(error);
  }
};

module.exports = verifyToken;
