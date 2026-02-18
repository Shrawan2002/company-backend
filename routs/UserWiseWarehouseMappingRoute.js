const express = require("express");
const {
  createWarehouseMapping,
  getWarehouseMappingList,
  updateWarehouseMapping,
  getWarehouseMappingDropdown,
  cancelWarehouseMapping,
  deleteWarehouseMapping
} = require("../controllers/UserWiseWareHouseMappingController");

const router = express.Router();

router.post("/user-wise-warehouse-mapping/create", createWarehouseMapping);
router.get("/user-wise-warehouse-mapping/list", getWarehouseMappingList);
router.put("/user-wise-warehouse-mapping/update/:id", updateWarehouseMapping);
router.get("/user-wise-warehouse-mapping/dropdown", getWarehouseMappingDropdown);
router.delete("/user-wise-warehouse-mapping/cancel/:id", cancelWarehouseMapping);
router.delete("/user-wise-warehouse-mapping/delete/:id", deleteWarehouseMapping);


module.exports = router;
