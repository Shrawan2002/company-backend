const express = require("express");
const {
  getAllDischargeTemplate,
  createDischargeTemplate,
  updateDischargeTemplate,
  deleteDischargeTemplate,
  cancelDischargeTemplate,
} = require("../controllers/DischargeSummaryTemplateMasterController");
const router = express.Router();


router.get("/discharge-summary-template-master/list", getAllDischargeTemplate);
router.post("/discharge-summary-template-master/create", createDischargeTemplate);
router.put("/discharge-summary-template-master/update/:id", updateDischargeTemplate);
router.delete("/discharge-summary-template-master/cancel/:id", cancelDischargeTemplate);
router.delete("/discharge-summary-template-master/delete/:id", deleteDischargeTemplate);


module.exports = router;
