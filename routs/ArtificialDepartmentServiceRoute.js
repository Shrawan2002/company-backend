const express = require("express");
const multer = require("multer");

const {
    createDepartmentListMaster,
  getPriceListdropdown,
  bulkImportPriceList,
  getAllPriceList,
  updateDepartmentListMaster,
  duplicatePriceListsBySponsor,
  findPriceListsByServiceIds,
  getAllPriceListByDefault
} = require("../controllers/ArtificialDepartmentServiceController");

const router = express.Router();
const upload = multer();

router.put("/artificial-price-list-master/create", updateDepartmentListMaster);
router.post("/artificial-price-list-master/duplicate", duplicatePriceListsBySponsor);
router.post(
  "/artificial-price-list-master/addBulk",
  upload.single("file"),
  bulkImportPriceList
);
router.get("/artificial-price-list-master/dropdown", getPriceListdropdown);
router.get("/artificial-price-list-master/list", getAllPriceList);
router.post("/artificial-price-list-master/listByServiceIds", findPriceListsByServiceIds);
router.get("/artificial-price-list-master/listByDefault", getAllPriceListByDefault);


module.exports = router;
