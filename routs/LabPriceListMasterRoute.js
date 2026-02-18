const express = require("express");
const multer = require("multer");

const {
  createPriceListMaster,
  getPriceListdropdown,
  bulkImportPriceList,
  getAllPriceList,
  updatePriceListMaster,
  findPriceListsByLabIds,
  getAllPriceListByDefault
} = require("../controllers/LabPriceListMasterController");

const router = express.Router();
const upload = multer();

router.put("/lab-price-list-master/create", updatePriceListMaster);
router.post(
  "/lab-price-list-master/addBulk",
  upload.single("file"),
  bulkImportPriceList
);
router.get("/lab-price-list-master/dropdown", getPriceListdropdown);
router.get("/lab-price-list-master/list", getAllPriceList);
router.post("/lab-price-list-master/listByLabIds", findPriceListsByLabIds);
router.get("/lab-price-list-master/listByDefault", getAllPriceListByDefault);

module.exports = router;
