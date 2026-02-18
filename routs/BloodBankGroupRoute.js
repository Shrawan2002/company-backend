const express = require("express");
const {
  createGroup,
  getAllGroup,
  updateGroup,
  deleteGroup,
  getGroupDropdown,
  cancelGroup,
} = require("../controllers/BloodBankGroupMasterController");

const router = express.Router();

router.post("/blood-bank-group/create", createGroup);
router.get("/blood-bank-group/list", getAllGroup);
router.put("/blood-bank-group/update/:id", updateGroup);
router.delete("/blood-bank-group/cancel/:id", cancelGroup);
router.delete("/blood-bank-group/delete/:id", deleteGroup);
router.get("/blood-bank-group/dropdown", getGroupDropdown);

module.exports = router;
