const express = require("express");
const {
    createRetailSalePOS,
    getAllRetailPos,
    deleteRetalPos,
    updateRetailSalePos,
    cancelRetalPos,
    getAllRetailOpdCredit,
    getAllRetailIpdCredit,
    getPendingBillQty
} = require("../controllers/RetailSalePosController");
const router = express.Router();

router.post("/retail-sale/create", createRetailSalePOS);
router.get("/retail-sale/list", getAllRetailPos);
router.get("/retail-sale-opd-credit/list", getAllRetailOpdCredit);
router.get("/retail-sale-ipd-credit/list", getAllRetailIpdCredit);
router.get("/retail-sale-pending-product/list", getPendingBillQty);
router.put("/retail-sale/update/:id",updateRetailSalePos);
router.delete("/retail-sale/delete/:id", deleteRetalPos);
router.delete("/retail-sale/cancel/:id", cancelRetalPos);


module.exports = router;
