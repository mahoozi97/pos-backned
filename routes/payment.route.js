const {
  verifyOrder,
  createOrder,
  chargeSavedCard,
  tapWebhook,
  getPayments,
} = require("../controllers/payment.controller");
const validateAndDraftOrder = require("../middleware/validateAndDraftOrder");
const verifyRole = require("../middleware/verifyRole");
const verifyToken = require("../middleware/verifyToken");

const router = require("express").Router();

router.get("/", verifyToken, verifyRole("Admin"), getPayments);
router.post("/create-order", verifyToken, validateAndDraftOrder, createOrder);
router.post("/verify-payment", verifyToken, verifyOrder);
router.post("/charge-saved-card", verifyToken, chargeSavedCard);
router.post("/webhook", tapWebhook);

module.exports = router;
