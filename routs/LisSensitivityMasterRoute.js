const express = require("express");
const {
  createsensitivity,
  getAllsensitivity,
  updatesensitivity,
  deletesensitivity,
  getsensitivitydropdown,
} = require("../controllers/LisSensitivityController");

const router = express.Router();

router.post("/lis-sensitivity/create", createsensitivity);
router.get("/lis-sensitivity/list", getAllsensitivity);
router.put("/lis-sensitivity/update/:id", updatesensitivity);
router.delete("/lis-sensitivity/delete/:id", deletesensitivity);
router.get("/lis-sensitivity/dropdown", getsensitivitydropdown);

module.exports = router;
