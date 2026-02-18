const express = require("express");

const {
    createAcknowledgement,
    getAllAcknowledge,
    updateDefReportType,
    updateCancelReportType,
    updateDoneReportType,
    getAllAcknowledgeProcedureReport
} = require("../controllers/RadiologyServiceAcknowledgementController");
const router = express.Router();



router.post("/service-acknowledgement/create", createAcknowledgement);
router.get("/service-acknowledgement/list", getAllAcknowledge);
router.get("/service-acknowledgement-radiology/list", getAllAcknowledgeProcedureReport);
router.put("/service-acknowledgement/def/:id", updateDefReportType);
router.put("/service-acknowledgement/cancel/:id", updateCancelReportType);
router.put("/service-acknowledgement/done/:id", updateDoneReportType);


module.exports = router;
