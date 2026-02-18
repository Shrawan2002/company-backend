const express = require("express");
const {
  createGroup,
  getAllGroup,
  updateGroup,
  deleteGroup,
  getGroupDropdown,
  cancelGroup,
} = require("../controllers/GroupController");

const router = express.Router();

router.post("/group-master/create", createGroup);
router.get("/group-master/list", getAllGroup);
router.put("/group-master/update/:id", updateGroup);
router.delete("/group-master/cancel/:id", cancelGroup);
router.delete("/group-master/delete/:id", deleteGroup);
router.get("/group-master/dropdown", getGroupDropdown);

module.exports = router;
