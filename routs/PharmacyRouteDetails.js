const express = require("express");
const {
    createRouteDetails,
    getAllRoute,
    updateRoute,
    getRouteDropdown,
    deleteRoute,
    cancelRoute
} = require("../controllers/PharmacyRouteDetailsController");

const router = express.Router();

router.post("/pharmacy-route/create", createRouteDetails);
router.get("/pharmacy-route/list", getAllRoute);
router.put("/pharmacy-route/update/:id", updateRoute);
router.get("/pharmacy-route/dropdown", getRouteDropdown);
router.delete("/pharmacy-route/delete/:id", deleteRoute);
router.delete("/pharmacy-route/cancel/:id", cancelRoute);

module.exports = router;
