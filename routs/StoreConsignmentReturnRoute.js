const express = require("express");
const {
  createStoreConsignmentReturn,
  getAllStoreConsignmentReturn,
  updateStoreConsignmentReturn,
  deleteStoreConsignmentReturn,
  StoreConsignmentReturndropdown,
  cancelStoreConsignmentReturn,
} = require("../controllers/StoreConsignmentReturnController");
const router = express.Router();
router.post("/store-consignment-return/create", createStoreConsignmentReturn);
router.get("/store-consignment-return/list", getAllStoreConsignmentReturn);
router.put(
  "/store-consignment-return/update/:id",
  updateStoreConsignmentReturn
);
router.delete(
  "/store-consignment-return/delete/:id",
  deleteStoreConsignmentReturn
);
router.delete(
  "/store-consignment-return/cancel/:id",
  cancelStoreConsignmentReturn
);
router.get(
  "/store-consignment-return/dropdown",
  StoreConsignmentReturndropdown
);
module.exports = router;
