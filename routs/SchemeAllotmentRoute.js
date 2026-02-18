const express = require("express");
const upload = require("../middleware/multer");
const {
  createSchemeAllotment,
  getAllSchemeAllotment,
  updatedSchemeAllotment,
  deleteSchemeAllotment,
  getSchemeAllotmentDropdown,
  cancelSchemeAllotment,
} = require("../controllers/SchemeAllotmentController");

const router = express.Router();
router.post("/scheme/create", upload.single("image"), createSchemeAllotment);
router.get("/scheme/list", getAllSchemeAllotment);
router.put("/scheme/update/:id", updatedSchemeAllotment);
router.delete("/scheme/cancel/:id", cancelSchemeAllotment);
router.delete("/scheme/delete/:id", deleteSchemeAllotment);
router.get("/scheme/dropdown", getSchemeAllotmentDropdown);

module.exports = router;
