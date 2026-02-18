const express = require("express");
const multer = require("multer");
const {
  createcity,
  getAllcity,
  updatecity,
  deletecity,
  getcitydropdown,
  cancelcity,
  bulkImport
} = require("../controllers/CityMasterController");

const router = express.Router();
const upload = multer();
router.post("/city/create", createcity);
router.get("/city/list", getAllcity);
router.put("/city/update/:id", updatecity);
router.delete("/city/cancel/:id", cancelcity);
router.delete("/city/delete/:id", deletecity);
router.get("/city/dropdown", getcitydropdown);

router.get("/city/addBulk", upload.single("file"), bulkImport);

module.exports = router;
