const express = require("express");
const {
  createspecimen,
  getAllspecimen,
  updatespecimen,
  deletespecimen,
  getspecimendropdown,
  cancelspecimen,
} = require("../controllers/SpecimenMasterController");

const router = express.Router();

router.post("/specimen/create", createspecimen);
router.get("/specimen/list", getAllspecimen);
router.put("/specimen/update/:id", updatespecimen);
router.delete("/specimen/cancel/:id", cancelspecimen);
router.delete("/specimen/delete/:id", deletespecimen);
router.get("/specimen/dropdown", getspecimendropdown);

module.exports = router;
