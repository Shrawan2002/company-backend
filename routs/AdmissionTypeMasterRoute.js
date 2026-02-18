const express = require("express");
const {
  createadmissiontype,
  getAllAdmissionType,
  updateAdmissionType,
  deleteAdmissionType,
  getAdmissionTypeDropdown,
  cancelAdmissionType,
} = require("../controllers/AdmissionTypeMasterController");

const router = express.Router();

router.post("/admission-type/create", createadmissiontype);
router.get("/admission-type/list", getAllAdmissionType);
router.put("/admission-type/update/:id", updateAdmissionType);
router.delete("/admission-type/delete/:id", deleteAdmissionType);
router.delete("/admission-type/cancel/:id", cancelAdmissionType);
router.get("/admission-type/dropdown", getAdmissionTypeDropdown);


module.exports = router;
