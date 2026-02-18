const express = require("express");
const multer = require("multer");
const {
  createIpdBill,
  getAllIPDBills,
  getAllIPDBillsActiveService,
  deleteIPDBill,
  updateIPDBill,
  updateDiscountBill,
  cancelIPDBill,
  bulkImportIndoorService,
  IndoorServiceInactive,
  AddNewIndoorService,
  getAllIPDBillsInvestigation,
  getTotalIpdBillingBalance,
  updateIPDBillOnSponserChange,
  getAllIPDBillRadiology
} = require("../controllers/IndoorServiceController");
const router = express.Router();
const upload = multer();

router.post("/ipd-billing/create", createIpdBill);
router.post(
  "/ipd-billing/bulkImport",
  upload.single("file"),
  bulkImportIndoorService
);
router.get("/ipd-billing/list", getAllIPDBills);
router.get("/ipd-billing-active-service/list", getAllIPDBillsActiveService);
router.get("/ipd-billing-radiology/list",getAllIPDBillRadiology);
router.get("/ipd-billing-investigation/list", getAllIPDBillsInvestigation);
router.delete("/ipd-billing/cancel/:id", cancelIPDBill);
router.delete("/ipd-billing/delete/:id", deleteIPDBill);
router.put("/ipd-billing/edit/:id", updateIPDBill);
router.put("/ipd-billing/update/:id", updateDiscountBill);
router.put("/ipd-billing/service-inactive", IndoorServiceInactive);
router.put("/ipd-billing/service-add", AddNewIndoorService);
router.get("/ipd-billing/balance/:ipd_no", getTotalIpdBillingBalance);
router.put("/ipd-billing/SponserChange/:ipd_no/:uhid/:sponsorId", updateIPDBillOnSponserChange);

module.exports = router;
