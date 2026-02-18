// routes/RoleRoutes.js

const express = require("express");
const {
  getRoles,
  getRoleById,
  createRole,
  updateRole,
  deleteRole,
} = require("../controllers/RoleMasterController");

const router = express.Router();

// Define the routes
router.get("/role-master/list", getRoles);
router.get("/role-master/:id", getRoleById);
router.post("/role-master/create", createRole);
router.put("/role-master/update/:id", updateRole);
router.delete("/role-master/delete/:id", deleteRole);
router.get("/role/dropdown", getRoles);
module.exports = router;
