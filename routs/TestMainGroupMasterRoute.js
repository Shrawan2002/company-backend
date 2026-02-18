const express = require("express");
const {
  createtestmaingroup,
  getAlltestmaingroup,
  updatetestmaingroup,
  deletetestmaingroup,
  gettestmaingroupdropdown,
  canceltestmaingroup,
} = require("../controllers/LisTestMainGroupMasterController");

const router = express.Router();

router.post("/test-main-group/create", createtestmaingroup);
router.get("/test-main-group/list", getAlltestmaingroup);
router.put("/test-main-group/update/:id", updatetestmaingroup);
router.delete("/test-main-group/cancel/:id", canceltestmaingroup);
router.delete("/test-main-group/delete/:id", deletetestmaingroup);
router.get("/test-main-group/dropdown", gettestmaingroupdropdown);

module.exports = router;
