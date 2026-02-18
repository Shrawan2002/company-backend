const express = require("express");
const {
  createOTEntry,
  getAllOtEntry,
  deleteOTEntry,
  updateOTEntry,
  cancelOTEntry,

} = require("../controllers/OtEntryController");
const router = express.Router();


router.post("/ot-entry/create", createOTEntry);
router.get("/ot-entry/list", getAllOtEntry);
router.delete("/ot-entry/cancel/:id", cancelOTEntry);
router.delete("/ot-entry/delete/:id", deleteOTEntry);
router.put("/ot-entry/edit/:id", updateOTEntry);

module.exports = router;
