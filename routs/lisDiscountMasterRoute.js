const express = require("express");
const {
  createlisdiscount,
  getAlllisdiscount,
  updatelisdiscount,
  deletelisdiscount,
  getlisdicountdropdown,
  cancellisdiscount
} = require("../controllers/LisDiscountMasterController");

const router = express.Router();

router.post("/lis-discount/create", createlisdiscount);
router.get("/lis-discount/list", getAlllisdiscount);
router.put("/lis-discount/update/:id", updatelisdiscount);
router.delete("/lis-discount/cancel/:id", cancellisdiscount);
router.delete("/lis-discount/delete/:id", deletelisdiscount);
router.get("/lis-discount/dropdown", getlisdicountdropdown);

module.exports = router;
