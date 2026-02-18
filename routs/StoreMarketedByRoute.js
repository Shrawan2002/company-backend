const express = require("express");
const {
    createStoreMarktedBy,
    getAllStoreMarketedBy,
    updateStoreMarketedBy,
    getStoreMarketedByDropdown,
    deleteStoreMarketedBy,
    cancelStoreMarketedBy
} = require("../controllers/StoreMarketedByController");

const router = express.Router();

router.post("/store-marketed/create", createStoreMarktedBy);
router.get("/store-marketed/list", getAllStoreMarketedBy);
router.put("/store-marketed/update/:id", updateStoreMarketedBy);
router.get("/store-marketed/dropdown", getStoreMarketedByDropdown);
router.delete("/store-marketed/delete/:id", deleteStoreMarketedBy);
router.delete("/store-marketed/cancel/:id", cancelStoreMarketedBy);

module.exports = router;
