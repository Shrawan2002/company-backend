const express = require("express");
const {
  getAllEchsReferral,
  createEchsReferral,
  updateEchsReferral,
  deleteEchsReferral,
  cancelEchsReferral,
} = require("../controllers/EchsReferralController");

const router = express.Router();
router.get("/echs-referral/list", getAllEchsReferral);
router.post("/echs-referral/create", createEchsReferral);
router.put("/echs-referral/update/:id", updateEchsReferral);
router.delete("/echs-referral/cancel/:id", cancelEchsReferral);
router.delete("/echs-referral/delete/:id", deleteEchsReferral);


module.exports = router;
