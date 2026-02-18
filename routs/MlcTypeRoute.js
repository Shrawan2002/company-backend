const express = require("express");
const {
  createMlcType,
  getAllMlcType,
  updateMlcType,
  deleteMlcType,
  getMlcTypesDropdown,
  cancelMlcType,
} = require("../controllers/MlcTypeController");

const router = express.Router();

router.post("/mlc-type/create", createMlcType);
router.get("/mlc-type/list", getAllMlcType);
router.put("/mlc-type/update/:id", updateMlcType);
router.delete("/mlc-type/delete/:id", deleteMlcType);
router.delete("/mlc-type/cancel/:id", cancelMlcType);
router.get("/mlc-type/dropdown", getMlcTypesDropdown);

module.exports = router;
