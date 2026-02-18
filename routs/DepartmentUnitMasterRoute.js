const express = require("express");
const {
  getAllDepartmentUnitMaster,
  createDepartmentUnitMaster,
  updateDepartmentUnitMaster,
  deleteDepartmentUnitMaster,
  getDepartmentUnitMasterDropdown,
  cancelDepartmentUnitMaster
} = require("../controllers/DepartmentUnitMasterController");
const router = express.Router();

router.get("/department-unit/list", getAllDepartmentUnitMaster);
router.post("/department-unit/create", createDepartmentUnitMaster);
router.put("/department-unit/update/:id", updateDepartmentUnitMaster);
router.delete("/department-unit/cancel/:id", cancelDepartmentUnitMaster);
router.delete("/department-unit/delete/:id", deleteDepartmentUnitMaster);
router.get("/department-unit/dropdown", getDepartmentUnitMasterDropdown);

module.exports = router;
