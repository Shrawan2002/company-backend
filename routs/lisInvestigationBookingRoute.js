const express = require("express");
const {
  createinvestigationbooking,
  getAllinvestigationbooking,
  deleteinvestigationbooking,
  updateinvestigationbooking,
  cancelinvestigationbooking,
  getAllInvestigationAndOPDBills
} = require("../controllers/lisInvestigationBookingController");
const router = express.Router();

router.post("/investigation-booking/create", createinvestigationbooking);
router.get("/investigation-booking-opd-billing/list", getAllInvestigationAndOPDBills);
router.get("/investigation-booking/list", getAllinvestigationbooking);
router.delete("/investigation-booking/delete/:id", deleteinvestigationbooking);
router.delete("/investigation-booking/cancel/:id", cancelinvestigationbooking);
router.put("/investigation-booking/edit/:id", updateinvestigationbooking);

module.exports = router;
