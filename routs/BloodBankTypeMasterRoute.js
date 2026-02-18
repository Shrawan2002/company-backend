const express = require("express");
const {
  createBloodType,
  getAllBloodType,
  updateBloodType,
  deleteBloodType,
  getBloodtypedropdown,
  cancelBloodType,
} = require("../controllers/BloodTypeMasterController");

const router = express.Router();

router.post("/blood-type/create", createBloodType);
router.get("/blood-type/list", getAllBloodType);
router.put("/blood-type/update/:id", updateBloodType);
router.delete("/blood-type/cancel/:id", cancelBloodType);
router.delete("/blood-type/delete/:id", deleteBloodType);
router.get("/blood-type/dropdown", getBloodtypedropdown);

module.exports = router;
