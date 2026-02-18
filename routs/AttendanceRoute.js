const express = require("express");
const upload = require("../middleware/multer");
const{ Employee }= require('../models/AttendenceModal');
const {Attendance} = require('../models/AttendenceModal');
const {
  calculateSalary,
    createEmployeeDepartment,
    getDepartmentDropdown,
    getAllDepartment,
    updateDepartment,
    cancelDepartment,
    deleteDepartment,
    createRole,
    getRoleDropdown,
    getAllRole,
    updateRole,
    cancelRole,
    deleteRole,
    createShift,
    getAllShifts,
    getShiftDropdown,
    updateShift,
    deleteShift,
    createEmployee,
    getAllEmployees,
    updateEmployee,
    cancelEmployee,
    deleteEmployee,getAttendance, updateAttendance, bulkUpdateAttendance , createPayroll,getEmployeePayroll,getAllPayrollsForMonth,updatePayroll,markPayrollAsPaid,deletePayroll

} = require("../controllers/AttendenceController");
const router = express.Router();

//Employee 
router.post("/employee/create",upload.fields([
    { name: 'proofOfIdentity', maxCount: 1 }, 
    { name: 'photo', maxCount: 1 }
  ]) ,createEmployee);
router.get("/employee/list", getAllEmployees);
router.put("/employee/update/:employeeId", upload.fields([
  { name: 'proofOfIdentity', maxCount: 1 }, 
  { name: 'photo', maxCount: 1 }
]) ,updateEmployee);
router.delete("/employee/cancel/:id", cancelEmployee);
router.delete("/employee/delete/:id", deleteEmployee);

//Employee Department
router.post("/employee-department/create", createEmployeeDepartment);
router.get("/employee-department/dropdown",getDepartmentDropdown);
router.get("/employee-department/list",getAllDepartment);
router.put("/employee-department/update/:id",updateDepartment);
router.delete("/employee-department/cancel/:id",cancelDepartment);
router.delete("/employee-department/delete/:id",deleteDepartment);

//Employee Role

router.post("/employee-role/create", createRole);
router.get("/employee-role/dropdown",getRoleDropdown);
router.get("/employee-role/list",getAllRole);
router.put("/employee-role/update/:id",updateRole);
router.delete("/employee-role/cancel/:id",cancelRole);
router.delete("/employee-role/delete/:id",deleteRole);

//Shift Routes

router.post("/employee-shift/create", createShift);
router.get("/employee-shift/dropdown",getShiftDropdown);
router.get("/employee-shift/list",getAllShifts);
router.put("/employee-shift/update/:id",updateShift);
router.delete("/employee-shift/delete/:id",deleteShift);




//  attendence 
router.post('/attendance/bulk/:date', bulkUpdateAttendance);
router.get('/attendance/:employeeId/:year/:month', getAttendance);

// Update attendance for a specific employee on a specific date
router.post('/attendance/:employeeId/:date', updateAttendance);

router.get('/calculate-salary/:employeeId/:year/:month', calculateSalary);




// Create Payroll
router.post('/payroll/:employeeId/:year/:month', createPayroll);

// Get Payroll (Read)
router.get('/payroll/:employeeId/:year/:month', getEmployeePayroll);
router.get('/payroll/:year/:month', getAllPayrollsForMonth);

// Update Payroll (Custom update)
router.put('/payroll/:employeeId/:year/:month', updatePayroll);

// Mark Payroll as Paid
router.put('/payroll/:employeeId/:year/:month/paid', markPayrollAsPaid);

// Delete Payroll (Soft delete)
router.delete('/payroll/:employeeId/:year/:month', deletePayroll);

module.exports = router;


module.exports = router;
