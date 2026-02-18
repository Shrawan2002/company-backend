const express = require("express");
const {
    createDietManagement,
    getDietManagementDetail,

} = require("../controllers/DietManagementController");

const router = express.Router();

router.post("/diet-management/create", createDietManagement );
router.get("/diet-management/detail/:ipd_no", getDietManagementDetail );


module.exports = router;
