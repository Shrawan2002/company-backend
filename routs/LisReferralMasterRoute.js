const express = require("express");
const {
  createlisreferral,
  getAlllisreferral,
  updatelisreferral,
  deletelisreferral,
  cancellisreferral
} = require("../controllers/LisReferralMasterController");
const router = express.Router();

router.get("/lis-referral/list", getAlllisreferral);
router.post("/lis-referral/create", createlisreferral);
router.put("/lis-referral/update/:id", updatelisreferral);
router.delete("/lis-referral/cancel/:id", cancellisreferral);
router.delete("/lis-referral/delete/:id", deletelisreferral);

module.exports = router;
