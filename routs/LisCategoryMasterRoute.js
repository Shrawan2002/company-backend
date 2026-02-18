const express = require("express");
const {
  createcategory,
  getAllcategory,
  updatecategory,
  deletecategory,
  getcategorydropdown,
  cancelcategory,
} = require("../controllers/LisCategoryMasterController");

const router = express.Router();

router.post("/category/create", createcategory);
router.get("/category/list", getAllcategory);
router.put("/category/update/:id", updatecategory);
router.delete("/category/cancel/:id", cancelcategory);
router.delete("/category/delete/:id", deletecategory);
router.get("/category/dropdown", getcategorydropdown);

module.exports = router;
