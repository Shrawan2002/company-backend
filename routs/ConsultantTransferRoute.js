const express = require("express");
const {
    createConsultantTransfer,
    getAllConsultantTransfer,
    updateConsultantTransfer,
    deleteConsultantTransfer,
    cancelConsultantTransfer
} = require("../controllers/ConsultantTransferController");

const router = express.Router();
router.post("/consultant-transfer/create", createConsultantTransfer);
router.get("/consultant-transfer/list", getAllConsultantTransfer);
router.put('/consultant-transfer/edit/:id', updateConsultantTransfer);
router.delete('/consultant-transfer/cancel/:id', cancelConsultantTransfer)
router.delete('/consultant-transfer/delete/:id', deleteConsultantTransfer)
module.exports = router;
