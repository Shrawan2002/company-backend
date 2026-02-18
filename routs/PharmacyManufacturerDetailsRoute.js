const express = require("express");
const {
    createmanufacturer,
    getAllManufacturer,
    updateManufacturer,
    getManufacturerDropdown,
    deleteManufacturer,
    cancelManufacturer
} = require("../controllers/PharmacyManufacturerDetailsController");

const router = express.Router();

router.post("/manufacturer/create", createmanufacturer);
router.get("/manufacturer/list", getAllManufacturer);
router.put("/manufacturer/update/:id", updateManufacturer);
router.delete("/manufacturer/cancel/:id", cancelManufacturer);
router.delete("/manufacturer/delete/:id", deleteManufacturer);
router.get("/manufacturer/dropdown", getManufacturerDropdown);

module.exports = router;
