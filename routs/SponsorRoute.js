const express = require("express");
const multer = require("multer");

const {
  createSponsor,
  getAllSponsors,
  updateSponsor,
  getSponsorsDropdown,
  deleteSponsor,
  cancelSponsor,
  bulkImportSponsors,
} = require("../controllers/SponsorContoller");

const router = express.Router();
const upload = multer();

router.get("/sponsor/list", getAllSponsors);
router.get("/sponsor/dropdown", getSponsorsDropdown);
router.post("/sponsor/create", createSponsor);
router.post(
  "/sponsor/addsponsoreMasterBulk",
  upload.single("file"),
  bulkImportSponsors
);
router.put("/sponsor/update/:id", updateSponsor);
router.delete("/sponsor/cancel/:id", cancelSponsor);
router.delete("/sponsor/delete/:id", deleteSponsor);

module.exports = router;
