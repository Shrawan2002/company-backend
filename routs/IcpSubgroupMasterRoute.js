const express = require("express");
const {
  createIcpSubGroup,
  getAllIcpSubGroup,
  updateIcpSubGroup,
  deleteIcpSubGroup,
  getIcpSubGroupDropdown,
  cancelIcpSubGroup,
} = require("../controllers/IcpSubGroupController");

const router = express.Router();

router.post("/icp-subgroup/create", createIcpSubGroup);
router.get("/icp-subgroup/list", getAllIcpSubGroup);
router.put("/icp-subgroup/update/:id", updateIcpSubGroup);
router.delete("/icp-subgroup/cancel/:id", cancelIcpSubGroup);
router.delete("/icp-subgroup/delete/:id", deleteIcpSubGroup);
router.get("/icp-subgroup/dropdown", getIcpSubGroupDropdown);

module.exports = router;
