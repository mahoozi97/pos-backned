const {
  addItem,
  getItems,
  getItemsByCategory,
  updateItem,
  deleteItem,
} = require("../controllers/item.controller");
const verifyRole = require("../middleware/verifyRole");
const verifyToken = require("../middleware/verifyToken");
const router = require("express").Router();

router.post("/", verifyToken, verifyRole("Admin"), addItem);
router.get("/", verifyToken, getItems);
router.get("/:categoryId", verifyToken, getItemsByCategory);
router.put("/edit/:itemId", verifyToken, verifyRole("Admin"), updateItem);
router.delete("/delete/:itemId", verifyToken, verifyRole("Admin"), deleteItem);

module.exports = router;
