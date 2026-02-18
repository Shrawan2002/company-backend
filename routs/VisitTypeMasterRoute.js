const express = require("express");
const {
  getAllVisitTypeMaster,
  createVisitTypeMaster,
  updateVisitTypeMaster,
  deleteVisitTypeMaster,
  getVisitTypeMasterDropdown,
  cancelVisitTypeMaster
} = require("../controllers/VisitTypeMasteController");
const router = express.Router();

router.get("/visit-type-master/list", getAllVisitTypeMaster);
router.post("/visit-type-master/create", createVisitTypeMaster);
router.put("/visit-type-master/update/:id", updateVisitTypeMaster);
router.delete("/visit-type-master/cancel/:id", cancelVisitTypeMaster);
router.delete("/visit-type-master/delete/:id", deleteVisitTypeMaster);
router.get("/visit-type-master/dropdown", getVisitTypeMasterDropdown);

module.exports = router;
