const express = require("express");
const {
    createFrequency,
    getAllFrequency,
    updateFrquency,
    deleteFrequency,
    cancelFrequency,
    getFrequencyDropdown,
} = require("../controllers/FrequencyMasterController");

const router = express.Router();

router.post("/frequency-master/create", createFrequency);
router.get("/frequency-master/list", getAllFrequency);
router.put("/frequency-master/update/:id", updateFrquency);
router.delete("/frequency-master/cancel/:id", cancelFrequency);
router.delete("/frequency-master/delete/:id", deleteFrequency);
router.get("/frequency-master/dropdown", getFrequencyDropdown);

module.exports = router;
