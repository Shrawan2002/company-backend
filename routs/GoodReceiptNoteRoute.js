const express = require("express");
const {
  createGoodReceiptNote,
  getAllGoodReceiptNote,
  updateGoodReceiptNote,
  deleteGoodReceiptNote,
  getGrnAddDetails,
  Grndropdown,
  cancelGoodReceiptNote,
  getAllGoodReceiptNoteSearchDetails,
  GrndropdownUnauthorised,
} = require("../controllers/GoodReceiptNoteController");

const router = express.Router();

router.post("/grn/create", createGoodReceiptNote);
router.get("/grn/list", getAllGoodReceiptNote);
router.put("/grn/update/:id", updateGoodReceiptNote);
router.delete("/grn/cancel/:id", cancelGoodReceiptNote);
router.delete("/grn/delete/:id", deleteGoodReceiptNote);
router.get("/grn/dropdown", Grndropdown);
router.get("/grn-unauthorise/dropdown", GrndropdownUnauthorised);
router.get("/grn/add-details/dropdown", getGrnAddDetails);
router.get("/grn-details/list", getAllGoodReceiptNoteSearchDetails);

module.exports = router;
