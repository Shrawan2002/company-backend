const express = require("express");
const {
  createFeegroup,
  getAllFeegroup,
  updateFeegroup,
  deleteFeegroup,
  getFeegroupDropdown,
  cancelFeegroup,
} = require("../controllers/FeeGroupController");

const router = express.Router();

router.post("/feegroup-master/create", createFeegroup);
router.get("/feegroup-master/list", getAllFeegroup);
router.put("/feegroup-master/update/:id", updateFeegroup);
router.delete("/feegroup-master/cancel/:id", cancelFeegroup);
router.delete("/feegroup-master/delete/:id", deleteFeegroup);
router.get("/feegroup-master/dropdown", getFeegroupDropdown);

module.exports = router;
