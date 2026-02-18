const express = require("express");
const {
    creategroup,
    getAllgroup,
    updateGroup,
    getGroupDropdown,
    deletegroup,
    cancelgroup
} = require("../controllers/PharmacyProductGroupController");

const router = express.Router();

router.post("/pharmacy-group/create", creategroup);
router.get("/pharmacy-group/list", getAllgroup);
router.put("/pharmacy-group/update/:id", updateGroup);
router.get("/pharmacy-group/dropdown", getGroupDropdown);
router.delete("/pharmacy-group/cancel/:id", cancelgroup);
router.delete("/pharmacy-group/delete/:id", deletegroup);

module.exports = router;
