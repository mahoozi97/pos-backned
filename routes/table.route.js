const router = require("express").Router();
const {
  addTable,
  getTables,
  updateTable,
} = require("../controllers/table.controller");
const verifyToken = require("../middleware/verifyToken");

router.post("/", verifyToken, addTable);
router.get("/", verifyToken, getTables);
router.put("/:tableId", verifyToken, updateTable);

module.exports = router;
