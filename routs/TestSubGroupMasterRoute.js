const express = require("express");
const {
  createtestsubgroup,
  getAlltestsubgroup,
  updatetestsubgroup,
  deletetestsubgroup,
  gettestsubgroupdropdown,
  canceltestsubgroup
} = require("../controllers/TestSubGroupMasterController");

const router = express.Router();

router.post("/test-sub-group/create", createtestsubgroup);
router.get("/test-sub-group/list", getAlltestsubgroup);
router.put("/test-sub-group/update/:id", updatetestsubgroup);
router.delete("/test-sub-group/cancel/:id", canceltestsubgroup);
router.delete("/test-sub-group/delete/:id", deletetestsubgroup);
router.get("/test-sub-group/dropdown", gettestsubgroupdropdown);

module.exports = router;
