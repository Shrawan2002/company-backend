const express = require("express");
const { createDiscountMaster } = require("../controllers/DiscountMasterController");

const router = express.Router();

router.route('/create-discount-master').post(createDiscountMaster )
module.exports = router;
