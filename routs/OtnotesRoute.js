const express = require("express");
const {
  createOtNotes,
  getAllOtnotes,
  updateOtNotes,
  deleteOTNotes,
  cancelOtnotes,
} = require("../controllers/OtNotesController");

const router = express.Router();

router.post("/otnotes/create", createOtNotes);
router.get("/otnotes/list", getAllOtnotes);
router.put("/otnotes/update/:id", updateOtNotes);
router.delete("/otnotes/delete/:id", deleteOTNotes);
router.delete("/otnotes/cancel/:id", cancelOtnotes);


module.exports = router;
