const express = require("express");
const {
  createEmrMainGroup,
  getAllEmrMainGroup,
  updateEmrMainGroup,
  deleteEmrMainGroup,
  getEmrMainGroupDropdown,
} = require("../controllers/EmrMainGroupController");

const router = express.Router();

router.post("/emr-main-group/create", createEmrMainGroup);
router.get("/emr-main-group/list", getAllEmrMainGroup);
router.put("/emr-main-group/update/:id", updateEmrMainGroup);
router.delete("/emr-main-group/delete/:id", deleteEmrMainGroup);
router.get("/emr-main-group/dropdown", getEmrMainGroupDropdown);

module.exports = router;
