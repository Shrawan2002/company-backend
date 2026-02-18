const express = require("express");
const {
  createBloodBank,
  getAllBloodBank,
  updateBloodBank,
  deleteBloodBank,
  getBloodBankdropdown,
  cancelBloodBnak,
} = require("../controllers/BloodBankMasterController");

const router = express.Router();

router.post("/blood-bank-master/create", createBloodBank);
router.get("/blood-bank-master/list", getAllBloodBank);
router.put("/blood-bank-master/update/:id", updateBloodBank);
router.delete("/blood-bank-master/cancel/:id", cancelBloodBnak);
router.delete("/blood-bank-master/delete/:id", deleteBloodBank);
router.get("/blood-bank-master/dropdown", getBloodBankdropdown);

module.exports = router;
