const express = require("express");
const {
    createDischargeSummary,
    updateDischargeSummary,
    getAllDischargeSummary,
    deleteDischargeSummary,
    cancelDischargeSummary
} = require("../controllers/DischargeSummaryController");

const router = express.Router();

router.post("/discharge-summary/create", createDischargeSummary);
router.put("/discharge-summary/edit/:id", updateDischargeSummary);
router.get("/discharge-summary/list", getAllDischargeSummary);
router.delete("/discharge-summary/cancel/:id", cancelDischargeSummary);
router.delete("/discharge-summary/delete/:id", deleteDischargeSummary);


module.exports = router;
