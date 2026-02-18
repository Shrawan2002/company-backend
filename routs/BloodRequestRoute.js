const express = require("express");
const {
  createBloodRequest,
  getAllBloodRequest,
  getAllBloodRequested,
  deleteBloodRequest,
  updateBloodRequest,
  cancelBloodRequest,
  cancelBloodRequestStatus,
  BloodRequestCrossMatch,
  BloodRequestIssue,
  BloodRequestDonor,

} = require("../controllers/BloodRequestController");
const router = express.Router();

router.post("/blood-request/create", createBloodRequest);
router.get("/blood-request/list", getAllBloodRequest);
router.get("/blood-requested/list", getAllBloodRequested);
router.delete("/blood-request/cancel/:id", cancelBloodRequest);
router.put("/blood-request-status/cancel/:id", cancelBloodRequestStatus);
router.put("/blood-request-status/crossmatch/:id", BloodRequestCrossMatch);
router.put("/blood-request-status/donor/:id", BloodRequestDonor);
router.put("/blood-request-status/issue/:id", BloodRequestIssue);
router.delete("/blood-request/delete/:id", deleteBloodRequest);
router.put("/blood-request/edit/:id", updateBloodRequest);

module.exports = router;
