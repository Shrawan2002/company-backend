const express = require("express");
const {
  createOTSchedule,
  getAllOtSchedule,
  deleteOTSchedule,
  updateOTSchedule,
  cancelOTScehdule,
  updateCancelSchedule,
  updateDoneSchedule,
  getAllOtsScheduled,
  getAllOtDoneSchedule
} = require("../controllers/OtScheduleController");
const router = express.Router();


router.post("/ot-schedule/create", createOTSchedule);
router.get("/ot-schedule/list", getAllOtSchedule);
router.get("/ot-scheduled/lists", getAllOtsScheduled);
router.get("/ot-schedule-done/list", getAllOtDoneSchedule);
router.delete("/ot-schedule/cancel/:id", cancelOTScehdule);
router.delete("/ot-schedule/delete/:id", deleteOTSchedule);
router.put("/ot-schedule/edit/:id", updateOTSchedule);
router.put("/ot-schedule/cancelled/:id", updateCancelSchedule);
router.put("/ot-schedule/done/:id", updateDoneSchedule);

module.exports = router;
