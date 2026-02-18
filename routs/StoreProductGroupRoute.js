const express = require("express");
const {
    createstoregroup,
    getAllstoregroup,
    updateStoreGroup,
    getStoreGroupDropdown,
    deletestoregroup,
    cancelstoregroup
} = require("../controllers/StoreProductGroupController");

const router = express.Router();

router.post("/store-group/create", createstoregroup);
router.get("/store-group/list", getAllstoregroup);
router.put("/store-group/update/:id", updateStoreGroup);
router.get("/store-group/dropdown", getStoreGroupDropdown);
router.delete("/store-group/cancel/:id", cancelstoregroup);
router.delete("/store-group/delete/:id", deletestoregroup);

module.exports = router;
