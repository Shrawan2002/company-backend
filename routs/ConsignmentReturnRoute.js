const express = require("express");
const {
  createConsignmentReturn,
  getAllConsignmentReturn,
  updateConsignmentReturn,
  deleteConsignmentReturn,
  ConsignmentReturndropdown,
  cancelConsignmentReturn,
} = require("../controllers/ConsignmentReturnController");
const router = express.Router();
router.post("/consignment-return/create", createConsignmentReturn);
router.get("/consignment-return/list", getAllConsignmentReturn);
router.put("/consignment-return/update/:id", updateConsignmentReturn);
router.delete("/consignment-return/delete/:id", deleteConsignmentReturn);
router.delete("/consignment-return/cancel/:id", cancelConsignmentReturn);
router.get("/consignment-return/dropdown", ConsignmentReturndropdown);
module.exports = router;
