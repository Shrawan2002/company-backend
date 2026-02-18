const express = require("express");
const {
    createStorProductSubGroup,
    getAllStoreProductSubGroup,
    updateStoreProductSubGroup,
    deleteStoreProductSubGroup,
    getStoreProductSubGroupDropdown,
    cancelStoreProductSubGroup
} = require("../controllers/StoreProductSubGroupController");

const router = express.Router();

router.post("/store-subgroup/create", createStorProductSubGroup);
router.get("/store-subgroup/list", getAllStoreProductSubGroup);
router.put("/store-subgroup/update/:id", updateStoreProductSubGroup);
router.delete("/store-subgroup/cancel/:id", cancelStoreProductSubGroup);
router.delete("/store-subgroup/delete/:id", deleteStoreProductSubGroup);
router.get("/store-subgroup/dropdown", getStoreProductSubGroupDropdown);

module.exports = router;
