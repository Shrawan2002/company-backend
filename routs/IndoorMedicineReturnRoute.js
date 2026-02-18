const express = require("express");
const {
    createIndoorMedicineReturn,
    getAllIndoorMedicineReturn,
    updateIndentMedicineReturn
} = require("../controllers/IndoorMedicineReturnController");
const router = express.Router();
router.post("/indoor-medicine-return/create", createIndoorMedicineReturn);
router.put("/indoor-medicine-return/update/:id", updateIndentMedicineReturn);
router.get("/indoor-medicine-return/list", getAllIndoorMedicineReturn);

module.exports = router;
