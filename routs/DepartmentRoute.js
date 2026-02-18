const express = require("express");
const {
  createDepartment,
  getAllDepartment,
  updateDepartment,
  deleteDepartment,
  getDepartmentDropdown,
  cancelDepartment,
} = require("../controllers/DepartmentController");

const router = express.Router();

router.post("/department/create", createDepartment);
router.get("/department/list", getAllDepartment);
router.put("/department/update/:id", updateDepartment);
router.delete("/department/cancel/:id", cancelDepartment);
router.delete("/department/delete/:id", deleteDepartment);
router.get("/department/dropdown", getDepartmentDropdown);

module.exports = router;
