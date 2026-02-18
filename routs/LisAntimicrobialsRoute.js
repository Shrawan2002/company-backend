const express = require("express");
const {
  createrantimicrobials,
  getAllantimicrobials,
  updateantimicrobials,
  deleteantimicrobials,
  getantimicrobialsdropdown,
} = require("../controllers/LisAntimicrobialsController");

const router = express.Router();

router.post("/lis-antimicrobials/create", createrantimicrobials);
router.get("/lis-antimicrobials/list", getAllantimicrobials);
router.put("/lis-antimicrobials/update/:id", updateantimicrobials);
router.delete("/lis-antimicrobials/delete/:id", deleteantimicrobials);
router.get("/lis-antimicrobials/dropdown", getantimicrobialsdropdown);

module.exports = router;
