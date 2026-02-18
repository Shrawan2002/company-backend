const express = require("express");
const {
    createstoremanufacturer,
    getAllStoreManufacturer,
    updateStoreManufacturer,
    getStoreManufacturerDropdown,
    deleteStoreManufacturer,
    cancelStoreManufacturer
} = require("../controllers/StoreManufacturerDetailsController");

const router = express.Router();

router.post("/store-manufacturer/create", createstoremanufacturer);
router.get("/store-manufacturer/list", getAllStoreManufacturer);
router.put("/store-manufacturer/update/:id", updateStoreManufacturer);
router.delete("/store-manufacturer/cancel/:id", cancelStoreManufacturer);
router.delete("/store-manufacturer/delete/:id", deleteStoreManufacturer);
router.get("/store-manufacturer/dropdown", getStoreManufacturerDropdown);

module.exports = router;
