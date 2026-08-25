require("dotenv").config();

const config = Object.freeze({
  port: process.env.PORT,
  databaseURI: process.env.MONGODB_URI,
  jwtSecretKey: process.env.JWT_SECRET_KEY,
  nodeEnv: process.env.NODE_ENV,
  jwtLifeTime: process.env.JWT_LIFETIME,
});

module.exports = config;
