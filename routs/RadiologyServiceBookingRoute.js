const express = require("express");
const {
  createRadiologyServiceBooking,
  getAllRadiologyServiceBooking,
  deleteRadiologyServiceBooking,
  updateRadiologyServiceBooking,
  cancelRadiologyServiceBooking,
  getRadiologyServiceBookingPrint,
  getRadiologyServiceBookingReportPrint,
  getAllRadiologyAcknowledgeServiceBooking
} = require("../controllers/RadiologyServiceBookingController");
const router = express.Router();

router.post("/radiology-service-booking/create", createRadiologyServiceBooking);
router.get("/radiology-service-booking/list", getAllRadiologyServiceBooking);
router.get("/radiology-service-booking-acknowledgement/list", getAllRadiologyAcknowledgeServiceBooking);
router.delete("/radiology-service-booking/delete/:id", deleteRadiologyServiceBooking);
router.delete("/radiology-service-booking/cancel/:id", cancelRadiologyServiceBooking);
router.put("/radiology-service-booking/edit/:id", updateRadiologyServiceBooking);
router.get("/print/hospital/radiology/radiology-service-booking", getRadiologyServiceBookingPrint);
router.get(
  "/print/hospital/radiology/radiology-service-booking-report",
  getRadiologyServiceBookingReportPrint
);

module.exports = router;
