const express = require("express");
const {
    createIndentMedicineIssue,
    getAllMedicineIssue,
    updateIndentMedicineIssue
} = require("../controllers/IndentMedicineIssueController");
const router = express.Router();
router.post("/indent-medicine-issue/create", createIndentMedicineIssue);
router.get("/indent-medicine-issue/list", getAllMedicineIssue);
router.put("/indent-medicine-issue/update/:id",updateIndentMedicineIssue);


module.exports = router;
