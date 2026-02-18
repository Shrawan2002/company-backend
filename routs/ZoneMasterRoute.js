const express = require("express");
const {
  getAllzone,
  createzone,
  updatezone,
  deletezone,
  getZonedropdown,
  cancelzone
} = require("../controllers/ZoneMasterController");
const router = express.Router();

router.get("/zone/list", getAllzone);
router.post("/zone/create", createzone);
router.put("/zone/update/:id", updatezone);
router.delete("/zone/cancel/:id", cancelzone);
router.delete("/zone/delete/:id", deletezone);
router.get("/zone/dropdown", getZonedropdown);

module.exports = router;
