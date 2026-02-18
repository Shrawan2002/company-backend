const express = require("express");
const {
  createIcpGroup,
  getAllIcpGroup,
  updateIcpGroup,
  deleteIcpGroup,
  getIcpGroupDropdown,
  cancelIcpGroup,
} = require("../controllers/IcpGroupMasterController");

const router = express.Router();

router.post("/icp-group/create", createIcpGroup);
router.get("/icp-group/list", getAllIcpGroup);
router.put("/icp-group/update/:id", updateIcpGroup);
router.delete("/icp-group/cancel/:id", cancelIcpGroup);
router.delete("/icp-group/delete/:id", deleteIcpGroup);
router.get("/icp-group/dropdown", getIcpGroupDropdown);

module.exports = router;
