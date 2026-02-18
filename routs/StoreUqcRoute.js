const express = require("express");
const {
    createStoreUqc,
    getAllStoreUqc,
    updateStoreUqc,
    deleteStoreUqc,
    getStoreUqcDropdown,
    cancelStoreUqc,
} = require("../controllers/StoreUqcMasterController");

const router = express.Router();

router.post("/store-uqc-master/create", createStoreUqc);
router.get("/store-uqc-master/list", getAllStoreUqc);
router.put("/store-uqc-master/update/:id",    updateStoreUqc);
router.delete("/store-uqc-master/cancel/:id", cancelStoreUqc);
router.delete("/store-uqc-master/delete/:id", deleteStoreUqc);
router.get("/store-uqc-master/dropdown", getStoreUqcDropdown);

module.exports = router;
