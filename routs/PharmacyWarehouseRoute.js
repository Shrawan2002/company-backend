const express = require("express");
const {
  createWarehouse,
  getAllWarehouse,
  updateWarehouse,
  deleteWarehouse,
  getWarehouseDropdown,
  cancelWarehouse,
} = require("../controllers/PharmacyWarehouseController");

const router = express.Router();

router.post("/warehouse/create", createWarehouse);
router.get("/warehouse/list", getAllWarehouse);
router.put("/warehouse/update/:id", updateWarehouse);
router.delete("/warehouse/cancel/:id", cancelWarehouse);
router.delete("/warehouse/delete/:id", deleteWarehouse);
router.get("/warehouse/dropdown", getWarehouseDropdown);

module.exports = router;
