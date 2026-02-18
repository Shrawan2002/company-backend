const express = require("express");
const {
    createPayTerms,
    getAllPayTerms,
    updatePayTerms,
    getPayTermsDropdown,
    deletePayTerms,
    cancelPayTerms
} = require("../controllers/PayTermsController");

const router = express.Router();

router.post("/pay-term/create", createPayTerms);
router.get("/pay-term/list", getAllPayTerms);
router.put("/pay-term/update/:id", updatePayTerms);
router.get("/pay-term/dropdown", getPayTermsDropdown);
router.delete("/pay-term/cancel/:id", cancelPayTerms);
router.delete("/pay-term/delete/:id", deletePayTerms);

module.exports = router;
