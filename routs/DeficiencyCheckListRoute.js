const express = require("express");
const {
  createDeficiencyChecklist,
  getAllDeficiencyChecklist,
  updateDeficiencyChecklist,
  deleteDeficiencyChecklist,
  getDeficiencyChecklistDropdown,
  cancelDeficiencyChecklist,
} = require("../controllers/DeficiencyCheckListController");

const router = express.Router();

router.post("/deficiency-checklist/create", createDeficiencyChecklist);
router.get("/deficiency-checklist/list", getAllDeficiencyChecklist);
router.put("/deficiency-checklist/update/:id", updateDeficiencyChecklist);
router.delete("/deficiency-checklist/cancel/:id", cancelDeficiencyChecklist);
router.delete("/deficiency-checklist/delete/:id", deleteDeficiencyChecklist);
router.get("/deficiency-checklist/dropdown", getDeficiencyChecklistDropdown);

module.exports = router;
