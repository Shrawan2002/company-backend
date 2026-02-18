const express = require("express");
const {
  getAllGRNs,

} = require("../controllers/GrnReportController");

const router = express.Router();

router.get(
  "/print/hospital/inventory/grn-report",
  getAllGRNs
);


module.exports = router;
