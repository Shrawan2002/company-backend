const express = require("express");
const {
  createDiscount,
  getAllDiscount,
  updateDiscount,
  deleteDiscount,
  getDiscountDropdown,
  cancelDiscount
} = require("../controllers/DiscountController");

const router = express.Router();

router.post("/discount/create", createDiscount);
router.get("/discount/list", getAllDiscount);
router.put("/discount/update/:id", updateDiscount);
router.delete("/discount/cancel/:id", cancelDiscount);
router.delete("/discount/delete/:id", deleteDiscount);
router.get("/discount/dropdown", getDiscountDropdown);

module.exports = router;
