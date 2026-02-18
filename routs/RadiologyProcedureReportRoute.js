const express = require("express");
const {
    createRadiologyProcedureReport,
    getAllRadiologyProcedureReport,
    updateRadiologyProcedureReport,
    deleteRadiologyProcedure,
    cancelRadiologyProcedure,
    AuthorizeRadiologyProcedureReport,
    getAllRadiologyProcedureReportIPD
} = require("../controllers/RadiologyProcedureReportController");

const router = express.Router();

router.post("/radiology-procedure-report/create", createRadiologyProcedureReport);
router.get("/radiology-procedure-report/list", getAllRadiologyProcedureReport);
router.get("/radiology-procedure-report-ipd/list", getAllRadiologyProcedureReportIPD);
router.put("/radiology-procedure-report/update/:id", updateRadiologyProcedureReport);
router.delete("/radiology-procedure-report/cancel/:id", cancelRadiologyProcedure);
router.delete("/radiology-procedure-report/delete/:id", deleteRadiologyProcedure);
router.put("/radiology-procedure-report/authorize/:id", AuthorizeRadiologyProcedureReport);


module.exports = router;
