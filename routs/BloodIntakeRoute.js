const express = require("express");
const {
  createBloodIntake,
  getAllBloodIntake,
  deleteBloodIntake,
  updateBloodIntake,
  cancelBloodIntake,
  getAllBloodIntakeComponentDetails,
  getBloodExpiryDateAndPrice
} = require("../controllers/BloodIntakeController");
const router = express.Router();

router.post("/blood-intake/create", createBloodIntake);
router.get("/blood-intake/list", getAllBloodIntake);
router.get("/blood-intake-expiry-date-price/list", getBloodExpiryDateAndPrice);
router.get("/blood-intake-component-details/list", getAllBloodIntakeComponentDetails);
router.delete("/blood-intake/cancel/:id", cancelBloodIntake);
router.delete("/blood-intake/delete/:id", deleteBloodIntake);
router.put("/blood-intake/edit/:id", updateBloodIntake);

module.exports = router;
