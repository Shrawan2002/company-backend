const express = require("express");
const {
    createDischargeMode,
    getAllDischarge,
    updateDischargeMode,
    deleteDischargeMode,
    getDischargeModedropdown,
    cancelDischargeMode,
} = require("../controllers/DischargeModeController");

const router = express.Router();

router.post("/discharge-mode/create", createDischargeMode);
router.get("/discharge-mode/list", getAllDischarge);
router.put("/discharge-mode/update/:id", updateDischargeMode);
router.delete("/discharge-mode/cancel/:id", cancelDischargeMode);
router.delete("/discharge-mode/delete/:id", deleteDischargeMode);
router.get("/discharge-mode/dropdown", getDischargeModedropdown);

module.exports = router;
