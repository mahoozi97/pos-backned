const createHttpError = require("http-errors");
const validator = require("validator");
const { containsArabic } = require("../services/utils");
const User = require("../models/User");
const bcrypt = require("bcrypt");

const register = async (req, res, next) => {
  try {
    const { name, email, phone, password, role } = req.body;

    if (!name || !email || !phone || !password || !role) {
      const error = createHttpError(400, "All fields are required!");
      return next(error);
    }

    if (containsArabic(name)) {
      const error = createHttpError(400, "Name must be in English!");
      return next(error);
    }

    if (!validator.isEmail(email)) {
      const error = createHttpError(400, "Please enter a valid email");
      return next(error);
    }

    if (!validator.isMobilePhone(phone, "ar-BH", { strictMode: true })) {
      const error = createHttpError(400, "Please enter a valid mobile number!");
      return next(error);
    }

    if (password.length < 6) {
      const error = createHttpError(
        400,
        "Please enter a password with at least 6 characters.",
      );
      return next(error);
    }

    const foundUser = await User.findOne({ email }).select("-password");

    if (foundUser) {
      const error = createHttpError(409, "You already have an account!");
      return next(error);
    }

    const createdUser = await User.create({
      name,
      email,
      phone,
      password,
      role,
    });

    // change to object and delete the password
    const { password: _password, ...userObject } = createdUser.toObject();

    console.log("✅ Signed up successfully", userObject);
    res
      .status(201)
      .json({ success: true, message: "New user created!", data: userObject });
  } catch (error) {
    console.log("❌ Sign up failed. Please try again: ", error.message);
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      const error = createHttpError(400, "All fields are required!");
      return next(error);
    }

    const foundUser = await User.findOne({ email });

    if (!foundUser) {
      const error = createHttpError(401, "Email or password incorrect!");
      return next(error);
    }

    const validPassword = await bcrypt.compare(password, foundUser.password);

    if (!validPassword) {
      const error = createHttpError(401, "email or password incorrect");
      return next(error);
    }

    const token = foundUser.generateToken();

    res.cookie("accessToken", token, {
      maxAge: 1000 * 60 * 60 * 24 * 30,
      httpOnly: true,
      sameSite: "none",
      secure: true,
    });

    const { password: _password, ...userObject } = foundUser.toObject();

    console.log("✅ User login successfully!", userObject);
    res.status(200).json({
      success: true,
      message: "User login successfully!",
      data: userObject,
    });
  } catch (error) {
    next(error);
  }
};

const getUser = async (req, res, next) => {
  try {
    const user = req.user;

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    res.clearCookie("accessToken");
    res
      .status(200)
      .json({ success: true, message: "User logout successfully!" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getUser,
  logout
};
