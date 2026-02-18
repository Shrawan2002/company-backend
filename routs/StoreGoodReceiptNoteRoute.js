const express = require("express");
const {
  createGoodReceiptNote,
  getAllGoodReceiptNote,
  updateGoodReceiptNote,
  deleteGoodReceiptNote,
  Grndropdown,
  cancelGoodReceiptNote,
  GrndropdownUnauthorise,
} = require("../controllers/StoreGoodReceiptNoteController");

const router = express.Router();

router.post("/store-grn/create", createGoodReceiptNote);
router.get("/store-grn/list", getAllGoodReceiptNote);
router.put("/store-grn/update/:id", updateGoodReceiptNote);
router.delete("/store-grn/cancel/:id", cancelGoodReceiptNote);
router.delete("/store-grn/delete/:id", deleteGoodReceiptNote);
router.get("/store-grn/dropdown", Grndropdown);
router.get("/store-grn-unauthorise/dropdown", GrndropdownUnauthorise);

module.exports = router;
