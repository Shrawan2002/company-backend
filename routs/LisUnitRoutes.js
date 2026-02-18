const express = require("express");
const {
  createunit,
  getAllunit,
  updateunit,
  deleteunit,
  getunitdropdown,
  cancelunit,
} = require("../controllers/ListUnitController");

const router = express.Router();

router.post("/unit/create", createunit);
router.get("/unit/list", getAllunit);
router.put("/unit/update/:id", updateunit);
router.delete("/unit/cancel/:id", cancelunit);
router.delete("/unit/delete/:id", deleteunit);
router.get("/unit/dropdown", getunitdropdown);

module.exports = router;
