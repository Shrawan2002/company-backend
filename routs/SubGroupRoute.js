const express = require("express");
const {
  createSubGroup,
  getAllSubGroup,
  updateSubGroup,
  deleteSubGroup,
  getSubGroupDropdown,
  cancelSubGroup,
  getAllSubGroupbyGroup
} = require("../controllers/SubGroupController");

const router = express.Router();

router.post("/subgroup-master/create", createSubGroup);
router.get("/subgroup-master/list", getAllSubGroup);
router.put("/subgroup-master/update/:id", updateSubGroup);
router.delete("/subgroup-master/cancel/:id", cancelSubGroup);
router.delete("/subgroup-master/delete/:id", deleteSubGroup);
router.get("/subgroup-master/dropdown", getSubGroupDropdown);
router.get("/subgroup-master-bygroup/list", getAllSubGroupbyGroup);


module.exports = router;
