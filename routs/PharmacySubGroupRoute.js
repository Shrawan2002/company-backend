const express = require("express");
const {
    createSubGroup,
    getAllSubGroup,
    updateSubGroup,
    deleteSubGroup,
    getSubGroupDropdown,
    cancelSubGroup
} = require("../controllers/PharmacySubGroupController");

const router = express.Router();

router.post("/pharmacy-subgroup/create", createSubGroup);
router.get("/pharmacy-subgroup/list", getAllSubGroup);
router.put("/pharmacy-subgroup/update/:id", updateSubGroup);
router.delete("/pharmacy-subgroup/cancel/:id", cancelSubGroup);
router.delete("/pharmacy-subgroup/delete/:id", deleteSubGroup);
router.get("/pharmacy-subgroup/dropdown", getSubGroupDropdown);

module.exports = router;
