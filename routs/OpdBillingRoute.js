const express = require("express");
const multer = require("multer");
const {
  createOpdBill,
  getAllOPDBills,
  getAllOPDBillsActiveService,
  deleteOPDBill,
  updateOPDBill,
  cancelOPDBill,
  bulkImportOpdBilling,
  getAllOPDBillsInvestigation,
  getAllOPDBillRadiology,
} = require("../controllers/OpdBillingController");
const router = express.Router();
const upload = multer();

router.post("/opd-billing/create", createOpdBill);
router.post(
  "/opd-billing/bulkImport",
  upload.single("file"),
  bulkImportOpdBilling
);
router.get("/opd-billing/list", getAllOPDBills);
router.get("/opd-billing-active-service/list", getAllOPDBillsActiveService);
router.get("/opd-billing-radiology/list", getAllOPDBillRadiology);
router.get("/opd-billing-investigation/list", getAllOPDBillsInvestigation);
router.delete("/opd-billing/cancel/:id", cancelOPDBill);
router.delete("/opd-billing/delete/:id", deleteOPDBill);
router.put("/opd-billing/edit/:id", updateOPDBill);

module.exports = router;
