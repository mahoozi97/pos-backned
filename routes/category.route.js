const {
  addCategory,
  getCategories,
  updateCategory,
  deleteCategory,
} = require("../controllers/category.controller");
const verifyRole = require("../middleware/verifyRole");
const verifyToken = require("../middleware/verifyToken");
const router = require("express").Router();

router.post("/", verifyToken, verifyRole("Admin"), addCategory);
router.get("/", verifyToken, getCategories);
router.put("/edit/:categoryId", verifyToken, verifyRole("Admin"), updateCategory);
router.delete("/delete/:categoryId", verifyToken, verifyRole("Admin"), deleteCategory);

module.exports = router;
