const express = require("express");
const {
    createGeneric,
    getAllGeneric,
    updateGeneric,
    deleteGeneric,
    getGenericDropdown,
    cancelGeneric
} = require("../controllers/GenericController");

const router = express.Router();

router.post("/generic-master/create", createGeneric);
router.get("/generic-master/list", getAllGeneric);
router.put("/generic-master/update/:id", updateGeneric);
router.delete("/generic-master/cancel/:id", cancelGeneric);
router.delete("/generic-master/delete/:id", deleteGeneric);
router.get("/generic-master/dropdown", getGenericDropdown);

module.exports = router;
