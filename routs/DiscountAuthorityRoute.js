const express = require("express");
const { creatediscountauthority } = require("../controllers/DiscountAuthorityController");

const router = express.Router();

router.route('/create-discount-authority').post(creatediscountauthority );
module.exports = router;
