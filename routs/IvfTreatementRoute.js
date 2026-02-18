const express = require("express");
const {
  createIvfTreatement,
  getAllIvfTreatement,
  updateIvfTreatement,
  cancelIvfTreatement,
  deleteIvfTreatement,
  getIvfTreatmentSinglePrint
} = require("../controllers/IvfTreatementController");

const router = express.Router();
router.post("/ivf-treatement/create", createIvfTreatement);
router.get("/ivf-treatement/all", getAllIvfTreatement);
router.get("/print/hospital/labour-room/ivf-treatement", getIvfTreatmentSinglePrint);
router.put("/ivf-treatement/update/:id", updateIvfTreatement);
router.delete("/ivf-treatement/cancel/:id", cancelIvfTreatement);
router.delete("/ivf-treatement/delete/:id", deleteIvfTreatement);



module.exports = router;
