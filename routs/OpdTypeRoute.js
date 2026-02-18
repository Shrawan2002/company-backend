const express = require("express");
const {
  createopdtype,
  getAllOpdTypes,
  updateOpdType,
  deleteOpdType,
  getOpdTypesDropdown,
  cancelOpdType,
} = require("../controllers/OpdTypeController");

const router = express.Router();

router.post("/opd-type/create", createopdtype);
router.get("/opd-type/list", getAllOpdTypes);
router.put("/opd-type/update/:id", updateOpdType);
router.delete("/opd-type/delete/:id", deleteOpdType);
router.delete("/opd-type/cancel/:id", cancelOpdType);
router.get("/opd-type/dropdown", getOpdTypesDropdown);

module.exports = router;
