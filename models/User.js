const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const config = require("../config/config");
const jwt = require("jsonwebtoken");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      minlength: 6,
      required: true,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
    },
    role: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);

userSchema.pre("save", async function (next) {
  if (this.password) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});

userSchema.methods.generateToken = function (lifeTime, purpose = "access") {
  // All tokens need the User ID and token type
  const payload = {
    _id: this._id,
    purpose,
  };

  const token = jwt.sign({ ...payload }, process.env.JWT_SECRET_KEY, {
    expiresIn: lifeTime || config.jwtLifeTime,
  });
  return token;
};

const User = mongoose.model("User", userSchema);

module.exports = User;
