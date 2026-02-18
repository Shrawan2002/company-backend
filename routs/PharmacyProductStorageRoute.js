const express = require("express");
const {
    createStorage,
    getAllStorage,
    updateStorage,
    getStorageDropdown,
    deleteStorage,
    cancelStorage
} = require("../controllers/PharmacyProductStorageController");

const router = express.Router();

router.post("/pharmacy-storage/create", createStorage);
router.get("/pharmacy-storage/list", getAllStorage);
router.put("/pharmacy-storage/update/:id", updateStorage);
router.get("/pharmacy-storage/dropdown", getStorageDropdown);
router.delete("/pharmacy-storage/cancel/:id", cancelStorage);
router.delete("/pharmacy-storage/delete/:id", deleteStorage);

module.exports = router;
