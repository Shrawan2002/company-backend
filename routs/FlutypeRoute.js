const express = require("express");
const {
  createFluType,
  getAllFluType,
  updateFluType,
  deleteFluType,
  getFluTypeDropdown,
  cancelFluType,
} = require("../controllers/FluTypeController");

const router = express.Router();

router.post("/flutype-master/create", createFluType);
router.get("/flutype-master/list", getAllFluType);
router.put("/flutype-master/update/:id", updateFluType);
router.delete("/flutype-master/cancel/:id", cancelFluType);
router.delete("/flutype-master/delete/:id", deleteFluType);
router.get("/flutype-master/dropdown", getFluTypeDropdown);

module.exports = router;
