const router = require("express").Router();
const {
  addOrder,
  getOrderById,
  getOrders,
  updateOrder,
} = require("../controllers/order.controller");
const verifyToken = require("../middleware/verifyToken");

router.post("/", verifyToken, addOrder);
router.get("/", verifyToken, getOrders);
router.get("/:orderId", verifyToken, getOrderById);
router.put("/:orderId", verifyToken, updateOrder);

module.exports = router;
