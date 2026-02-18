const express = require("express");
const {
  register,
  login,
  updateUser,
  deleteUser,
  getUserById,
  getAllUsers,
  logout,
} = require("../controllers/UserController");

const router = express.Router();

router.post("/register", register);
router.post("/auth/login", login);
router.put("/user/:id", updateUser);

// Delete user
router.delete("/user/:id", deleteUser);

// Get user by ID
router.get("/user/:id", getUserById);

// Get all users
router.get("/user", getAllUsers);

module.exports = router;
