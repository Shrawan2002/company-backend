const express = require("express");
const {
    createRetailSaleReturn,
    getAllRetailSaleReturn,
    deleteRetailSaleReturn,
    updateRetailSaleReturn,
    cancelRetailSaleReturn
} = require("../controllers/RetailSaleReturnController");
const router = express.Router();

router.post("/retail-sale-return/create", createRetailSaleReturn);
router.get("/retail-sale-return/list", getAllRetailSaleReturn);
router.put("/retail-sale-return/update/:id", updateRetailSaleReturn);
router.delete("/retail-sale-return/delete/:id", deleteRetailSaleReturn);
router.delete("/retail-sale-return/cancel/:id", cancelRetailSaleReturn);


module.exports = router;
