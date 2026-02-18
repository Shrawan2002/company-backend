const express = require("express");
const {
    createMarktedBy,
    getAllMarketedBy,
    updateMarketedBy,
    getMarketedByDropdown,
    deleteMarketedBy,
    cancelMarketedBy
} = require("../controllers/PharmacyMarketedByController");

const router = express.Router();

router.post("/pharmacy-marketed/create", createMarktedBy);
router.get("/pharmacy-marketed/list", getAllMarketedBy);
router.put("/pharmacy-marketed/update/:id", updateMarketedBy);
router.get("/pharmacy-marketed/dropdown", getMarketedByDropdown);
router.delete("/pharmacy-marketed/delete/:id", deleteMarketedBy);
router.delete("/pharmacy-marketed/cancel/:id", cancelMarketedBy);

module.exports = router;
