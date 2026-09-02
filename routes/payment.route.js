const {
  verifyOrder,
  createOrder,
  chargeSavedCard,
  tapWebhook,
} = require("../controllers/payment.controller");
const validateAndDraftOrder = require("../middleware/validateAndDraftOrder");
const verifyToken = require("../middleware/verifyToken");

const router = require("express").Router();

router.post("/create-order", verifyToken, validateAndDraftOrder, createOrder);
router.post("/verify-payment", verifyToken, verifyOrder);
router.post("/charge-saved-card", verifyToken, chargeSavedCard);
router.post("/webhook", tapWebhook);

module.exports = router;
