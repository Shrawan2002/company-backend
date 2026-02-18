const express = require("express");
const {
  createreason,
  getAllreason,
  updatereason,
  deletereason,
  getreasondropdown,
} = require("../controllers/LisReasonMasterController");

const router = express.Router();

router.post("/lis-reason/create", createreason);
router.get("/lis-reason/list", getAllreason);
router.put("/lis-reason/update/:id", updatereason);
router.delete("/lis-reason/delete/:id", deletereason);
router.get("/lis-reason/dropdown", getreasondropdown);

module.exports = router;
