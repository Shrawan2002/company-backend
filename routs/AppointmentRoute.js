const express = require("express");
const {
    createAppointment,
    getAllAppointment,
    updateAppoinment,
    deleteAppointment,
    cancelAppointment,
    authorizeAppointment,
    getAllAppointmentNotAuthorise
} = require("../controllers/AppointmentBookingController");
const router = express.Router();
router.post("/appointment/create", createAppointment);
router.get("/appointment/list", getAllAppointment);
router.get("/appointment/not-authorise", getAllAppointmentNotAuthorise);
router.put("/appointment/update/:id", updateAppoinment);
router.put('/appointment/authorize/:app_no', authorizeAppointment);
router.delete("/appointment/cancel/:id", cancelAppointment);
router.delete("/appointment/delete/:id", deleteAppointment);
module.exports = router;
