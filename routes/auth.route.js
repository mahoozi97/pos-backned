const router = require("express").Router();
const {
  register,
  login,
  getUser,
  logout,
} = require("../controllers/auth.controller");
const verifyToken = require("../middleware/verifyToken");

router.post("/register", register);
router.post("/login", login);
router.post("/logout", verifyToken, logout);

router.get("/", verifyToken, getUser);

module.exports = router;
