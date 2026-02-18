const express = require("express");
const {
  createReferralMaster,
  getAllReferralMaster,
  updatedReferralMaster,
  deleteReferralMaster,
  getReferralMasterDropdown,
  cancelReferralMaster,
} = require("../controllers/ReferalController");
const router = express.Router();

router.get("/referral/list", getAllReferralMaster);
router.post("/referral/create", createReferralMaster);
router.put("/referral/update/:id", updatedReferralMaster);
router.delete("/referral/delete/:id", deleteReferralMaster);
router.delete("/referral/cancel/:id", cancelReferralMaster);
router.get("/referral/dropdown", getReferralMasterDropdown);

module.exports = router;
