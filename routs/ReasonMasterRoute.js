const express = require("express");
const {
  createReasonMaster,
  getAllReasonMaster,
  updateReasonMaster,
  deleteReasonMaster,
  getReasonMasterDropdown,
  cancelReasonMaster,
} = require("../controllers/ReasonMasterController");

const router = express.Router();

router.post("/reason-master/create", createReasonMaster);
router.get("/reason-master/list", getAllReasonMaster);
router.put("/reason-master/update/:id", updateReasonMaster);
router.delete("/reason-master/cancel/:id", cancelReasonMaster);
router.delete("/reason-master/delete/:id", deleteReasonMaster);
router.get("/reason-master/dropdown", getReasonMasterDropdown);

module.exports = router;
