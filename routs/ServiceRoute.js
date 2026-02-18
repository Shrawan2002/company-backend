const express = require("express");
const multer = require('multer');
const {
  getAllService,
  createService,
  updatedService,
  deleteService,
  getServiceDropdown,
  bulkImport,
  cancelService,
  getAllServicebySubGroup
} = require("../controllers/ServiceController");
const router = express.Router();

const upload = multer();
router.get("/service/list", getAllService);
router.get("/service-bysubgroup/list", getAllServicebySubGroup);
router.post("/service/create", createService);
router.post("/service/addServiceMasterBulk", upload.single('file'), bulkImport);
router.put("/service/update/:id", updatedService);
router.delete("/service/cancel/:id", cancelService);
router.delete("/service/delete/:id", deleteService);
router.get("/service/dropdown", getServiceDropdown);


module.exports = router;
