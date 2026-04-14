const express = require("express");
const router = express.Router();

const {
  getInventory,
  addInventory,
  updateInventory,
  issueInventory,
} = require("./inventory.controller");

router.get("/", getInventory);
router.post("/", addInventory);
router.put("/:id", updateInventory);
router.put("/:id/issue", issueInventory);

module.exports = router;
