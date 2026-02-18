const express = require("express");
const {
  getAllDonor,
  createDonor,
  updateDonor,
  deleteDonor,
  cancelDonor,
  getDonorDropdown,
  calculateTotalCredit
} = require("../controllers/DonorMasterController");
const router = express.Router();
router.get("/donor/list", getAllDonor);
router.get("/donor/calculate-total-credit", calculateTotalCredit);
router.get("/donor/dropdown", getDonorDropdown);
router.post("/donor/create", createDonor);
router.put("/donor/update/:id", updateDonor);
router.delete("/donor/cancel/:id", cancelDonor);
router.delete("/donor/delete/:id", deleteDonor);


module.exports = router;
