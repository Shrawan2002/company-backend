const express = require("express");
const {
  getAllDepartmentUnitHead,
  createDepartmentUnitHead,
  updateDepartmentUnitHead,
  deleteDepartmentUnitHead,
  getDepartmentUnitHeadDropdown,
  cancelDepartmentUnitHead
} = require("../controllers/DepartmentUnitHeadContoller");
const router = express.Router();

router.get("/department-unit-head/list", getAllDepartmentUnitHead);
router.post("/department-unit-head/create", createDepartmentUnitHead);
router.put("/department-unit-head/update/:id", updateDepartmentUnitHead);
router.delete("/department-unit-head/cancel/:id", cancelDepartmentUnitHead);
router.delete("/department-unit-head/delete/:id", deleteDepartmentUnitHead);
router.get("/department-unit-head/dropdown", getDepartmentUnitHeadDropdown);

module.exports = router;
