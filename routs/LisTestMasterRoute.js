const express = require("express");
const multer = require("multer");

const {
  createTestPanel,
  getTestPanelsList,
  updateTestPanel,
  deleteTestPanel,
  getTestPanelDropdown,
} = require("../controllers/ListTestMasterController");
const {
  bulkImportListestMaster,
} = require("../service/builkImportLisTestMaster");

const router = express.Router();
const upload = multer();
router.post("/lis-test-panel/create", createTestPanel);
router.get("/lis-test-panel/list", getTestPanelsList);
router.put("/lis-test-panel/update/:id", updateTestPanel);
router.delete("/lis-test-panel/delete/:id", deleteTestPanel);
router.get("/lis-test-panel/dropdown", getTestPanelDropdown);
router.post( "/lis-test-panel/addBulk", upload.single("file"),bulkImportListestMaster);

module.exports = router;
