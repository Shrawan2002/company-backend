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
  BloodRequestDonor,
  BloodRequestIssue,
} = require("../controllers/NurseBloodRequestController");
const router = express.Router();

router.post("/nurse-blood-request/create", createBloodRequest);
router.get("/nurse-blood-request/list", getAllBloodRequest);
router.get("/nurse-blood-requested/list", getAllBloodRequested);
router.delete("/nurse-blood-request/cancel/:id", cancelBloodRequest);
router.delete("/nurse-blood-request/delete/:id", deleteBloodRequest);
router.put("/nurse-blood-request/edit/:id", updateBloodRequest);


router.put("/nurse-blood-request-status/cancel/:id", cancelBloodRequestStatus);
router.put("/nurse-blood-request-status/crossmatch/:id", BloodRequestCrossMatch);
router.put("/nurse-blood-request-status/donor/:id", BloodRequestDonor);
router.put("/nurse-blood-request-status/issue/:id", BloodRequestIssue);


module.exports = router;
