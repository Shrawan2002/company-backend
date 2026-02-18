const express = require("express");
const {
  createDeficiencyChecklists,
  getAllIpdDetails
} = require("../controllers/DeficiencyCheckListsController");

const router = express.Router();

router.post("/deficiency-checklists/create", createDeficiencyChecklists);
router.get("/deficiency-checklists-patient/list", getAllIpdDetails);

module.exports = router;
