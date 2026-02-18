const express = require("express");
const multer = require("multer");

const {
  createPriceListMaster,
  getPriceListdropdown,
  bulkImportPriceList,
  getAllPriceList,
  updatePriceListMaster,
  duplicatePriceListsBySponsor,
  findPriceListsByServiceIds,
  getAllPriceListByDefault,
  getAllPriceListRadiology
} = require("../controllers/PriceListMasterController");

const router = express.Router();
const upload = multer();

router.put("/price-list-master/create", updatePriceListMaster);
router.post("/price-list-master/duplicate", duplicatePriceListsBySponsor);
router.post(
  "/price-list-master/addBulk",
  upload.single("file"),
  bulkImportPriceList
);
router.get("/price-list-master/dropdown", getPriceListdropdown);
router.get("/price-list-master/list", getAllPriceList);
router.get("/price-list-master-radiology/list", getAllPriceListRadiology);
router.post("/price-list-master/listByServiceIds", findPriceListsByServiceIds);
router.get("/price-list-master/listByDefault", getAllPriceListByDefault);



module.exports = router;
