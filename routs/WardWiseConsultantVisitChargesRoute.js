const express = require("express");
const {
  getAllVisitCharges,
  createVisitCharges,
  updateVisitCharges,
  deleteVisitCharges,
  cancelVisitCharges,
  getWardCharge
} = require("../controllers/WardWiseConsultantVisitChargesController");
const router = express.Router();

router.get("/ward-wise-consultant-visit-charges/list", getAllVisitCharges);
router.get("/consultant-ward/charge", getWardCharge);
router.post("/ward-wise-consultant-visit-charges/create", createVisitCharges);
router.put("/ward-wise-consultant-visit-charges/update/:id", updateVisitCharges);
router.delete("/ward-wise-consultant-visit-charges/cancel/:id", cancelVisitCharges);
router.delete("/ward-wise-consultant-visit-charges/delete/:id", deleteVisitCharges);


module.exports = router;
