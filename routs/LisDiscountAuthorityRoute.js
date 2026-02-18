const express = require("express");
const {
    creatediscountauhtority,
    getAllDiscountAuthority,
    updateDiscountAuthority,
    deletediscountauthority,
    getdiscountauthoritydropdown,
    canceldiscountauthority
} = require("../controllers/LisDiscountAuthorityController");

const router = express.Router();

router.post("/lis-discount-authority/create", creatediscountauhtority);
router.get("/lis-discount-authority/list", getAllDiscountAuthority);
router.put("/lis-discount-authority/update/:id", updateDiscountAuthority);
router.delete("/lis-discount-authority/cancel/:id", canceldiscountauthority);
router.delete("/lis-discount-authority/delete/:id", deletediscountauthority);
router.get("/lis-discount-authority/dropdown", getdiscountauthoritydropdown);

module.exports = router;
