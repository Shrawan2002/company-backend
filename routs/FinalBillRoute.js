const express = require("express");
const {
    createFinalBill,
    updateServiceinFinalBill,
    updateAuthStatusFInalBill
} = require("../controllers/FinalBillController");

const router = express.Router();

router.post("/final-bill/create", createFinalBill);
router.post("/update-indoor-service-in-finalBill/", updateServiceinFinalBill);
router.put("/final-bill/authorise/:id", updateAuthStatusFInalBill);

module.exports = router;
