const express = require("express");
const {
    createUqc,
    getAllUqc,
    updateUqc,
    deleteUqc,
    getUqcDropdown,
    cancelUqc,
} = require("../controllers/UqcMasterController");

const router = express.Router();

router.post("/uqc-master/create", createUqc);
router.get("/uqc-master/list", getAllUqc);
router.put("/uqc-master/update/:id", updateUqc);
router.delete("/uqc-master/cancel/:id", cancelUqc);
router.delete("/uqc-master/delete/:id", deleteUqc);
router.get("/uqc-master/dropdown", getUqcDropdown);

module.exports = router;
