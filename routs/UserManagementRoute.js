const express = require("express");
const {
  getUserList,
  createUser,
  deleteUser,
  updateUser,
} = require("../controllers/UserManagementController");
const router = express.Router();

router.get("/user-management/list", getUserList);
router.post("/user-management/create", createUser);
router.delete("/user-management/delete/:id", deleteUser);
router.put("/user-management/update/:id", updateUser);

module.exports = router;
