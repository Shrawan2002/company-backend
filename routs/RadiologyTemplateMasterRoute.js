const express = require("express");
const {
    createRadiologyTemplate,
    getAllRadiologyTemplate,
    updateRadiologyTemplate,
    deleteRadiologyTemplate,
    getRadiologyTemplateDropdownDropdown,
    cancelRadiologyTemplate,
} = require("../controllers/RadiologyTemplateMasterController");

const router = express.Router();

router.post("/radiology-template/create", createRadiologyTemplate);
router.get("/radiology-template/list", getAllRadiologyTemplate);
router.put("/radiology-template/update/:id", updateRadiologyTemplate);
router.delete("/radiology-template/cancel/:id", cancelRadiologyTemplate);
router.delete("/radiology-template/delete/:id", deleteRadiologyTemplate);
router.get("/radiology-template/dropdown", getRadiologyTemplateDropdownDropdown);

module.exports = router;
