const express = require("express");
const {
  createVertical,
  getAllVertical,
  updateVertical,
  deleteVertical,
  getVerticalDropdown,
  cancelVertical,
} = require("../controllers/VerticalController");

const router = express.Router();

router.post("/vertical-master/create", createVertical);
router.get("/vertical-master/list", getAllVertical);
router.put("/vertical-master/update/:id", updateVertical);
router.delete("/vertical-master/cancel/:id", cancelVertical);
router.delete("/vertical-master/delete/:id", deleteVertical);
router.get("/vertical-master/dropdown", getVerticalDropdown);

module.exports = router;
