const express = require("express");
const {
  getAllJuniorResident,
  createJuniorResident,
  updateJuniorResident,
  deleteJuniorResident,
  getJuniorResidentdropdown,
  cancelJuniorResident,
} = require("../controllers/JuniorResidentMasterController");
const router = express.Router();

router.get("/junior-resident/list", getAllJuniorResident);
router.post("/junior-resident/create", createJuniorResident);
router.put("/junior-resident/update/:id", updateJuniorResident);
router.delete("/junior-resident/cancel/:id", cancelJuniorResident);
router.delete("/junior-resident/delete/:id", deleteJuniorResident);
router.get("/junior-resident/dropdown", getJuniorResidentdropdown);

module.exports = router;
