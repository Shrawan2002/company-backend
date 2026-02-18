const express = require("express");
const multer = require('multer');

const {
  createPatientRegisteration,
  getAllPatientRegisterations,
  deletePatientRegisteration,
  updatePatientRegisteration,
  getPatientRegisterationDetails,
  getPatientRegisterationPrintDetails,
  getPatientSearchdetails,
  cancelPatientRegisteration,
  getAllPatientRegisterationsGynae,
  getAllPatientRegisterationsToday,
  OpdDOnePatientRegisteration,
  getAllPatientRegisterationsTodayOpdDone,
  DeferPatientRegisteration,
  getAllPatientRegisterationsTodayDefer,
  RevertPatientRegisteration
} = require("../controllers/PatientRegisterationController");

const { importExcelData } = require("../service/bulkImportOpdPatient")

const router = express.Router();
const upload = multer();

router.post("/patient-registeration/create", createPatientRegisteration);
router.get("/patient-registeration/list", getAllPatientRegisterations);
router.get("/patient-registeration-gynae/list", getAllPatientRegisterationsGynae);
router.get("/patient-registeration-today/list", getAllPatientRegisterationsToday);
router.get("/patient-registeration-done/list", getAllPatientRegisterationsTodayOpdDone);
router.get("/patient-registeration-defer/list", getAllPatientRegisterationsTodayDefer);
router.put("/patient-registeration/update/:id", updatePatientRegisteration);
router.put("/patient-registeration/done/:id", OpdDOnePatientRegisteration);
router.put("/patient-registeration/defer/:id", DeferPatientRegisteration);
router.put("/patient-registeration/revert/:id", RevertPatientRegisteration);
router.delete("/patient-registeration/cancel/:id", cancelPatientRegisteration);
router.delete("/patient-registeration/delete/:id", deletePatientRegisteration);
router.get("/patient-registeration/details", getPatientRegisterationDetails);
router.get("/hospital/outpatient-management/opd-billing", getPatientRegisterationDetails);
router.get(
  "/patient-registeration/print/:id",
  getPatientRegisterationPrintDetails
);
router.get("/patient-registeration/searchdetail", getPatientSearchdetails);
 //router.post("/patient-registeration/addBulk", upload.single('file'), importExcelData);
router.post("/patient-registeration/addBulk", upload.single("file"), async (req, res) => {
  try {
    await importExcelData(req.file);
    res.status(200).json({ message: "Data imported successfully." });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ error: "Data import failed." });
  }
});


module.exports = router;


