const express = require("express");
const {
    createLisTemplate,
    getAllTemplate,
    updateLisTemplate,
    deleteLisTemplate,
    getTemplateMasterDropdown,
    cancelLisTemplate
} = require("../controllers/LisTemplateMasterController");
const router = express.Router();
router.post("/lis-template/create", createLisTemplate);
router.get("/lis-template/list", getAllTemplate);
router.put("/lis-template/update/:id", updateLisTemplate);
router.delete("/lis-template/cancel/:id", cancelLisTemplate);
router.delete("/lis-template/delete/:id", deleteLisTemplate);
router.get("/lis-template/dropdown/", getTemplateMasterDropdown);
module.exports = router;
