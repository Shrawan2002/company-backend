const express = require("express");
const {
  getAllWardCategoryMaster,
  createWardCategoryMaster,
  updateWardCategoryMaster,
  deleteWardCategoryMaster,
  getWardCategoryMasterDropdown,
  cancelWardCategoryMaster,
} = require("../controllers/WardCategoryMasterController");
const router = express.Router();

router.get("/ward-category/list", getAllWardCategoryMaster);
router.post("/ward-category/create", createWardCategoryMaster);
router.put("/ward-category/update/:id", updateWardCategoryMaster);
router.delete("/ward-category/cancel/:id", cancelWardCategoryMaster);
router.delete("/ward-category/delete/:id", deleteWardCategoryMaster);
router.get("/ward-category/dropdown", getWardCategoryMasterDropdown);

module.exports = router;
