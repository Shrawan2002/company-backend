const express = require("express");
const {
  createstatemaster,
  getAllstatemaster,
  updateState,
  deleteState,
  getStateDropdown,
  cancelState,
} = require("../controllers/StateMasterController");

const router = express.Router();

router.post("/state/create", createstatemaster);
router.get("/state/list", getAllstatemaster);
router.put("/state/update/:id", updateState);
router.delete("/state/cancel/:id", cancelState);
router.delete("/state/delete/:id", deleteState);
router.get("/state/dropdown", getStateDropdown);

module.exports = router;
