const express = require("express");
const {
  getAllIndoorRegisteration,
  createIndoorRegisteration,
  updateIndoorRegisteration,
  deleteIndoorRegisteration,
  getIndoorRegisterationDetail,
  getIndoorRegisterationDetailList,
  getIndoorRegisterationDetailListAll,
  checkIndoorRegisterationUHID,
  getIndoorRegisterationStatus,
  cancelIndoorRegisteration,
  getIndoorRegisterationBillingDetail,
  getAllIndoorRegisterationAdmitPatient,
  getIndoorRegisterationDischargeToday,
  getIndoorRegisterationAdmitToday,
  getIndoorRegisterationDetailListSummary,
  getLastInsertedIpdNo
} = require("../controllers/IndoorRegisterationController");
const router = express.Router();

router.get("/indoor-registeration/list", getAllIndoorRegisteration);
router.get(
  "/indoor-registeration-admit-patient/list",
  getAllIndoorRegisterationAdmitPatient
);
router.get(
  "/indoor-registeration-today-discharge/list",
  getIndoorRegisterationDischargeToday
);
router.get(
  "/indoor-registeration-today-admit/list",
  getIndoorRegisterationAdmitToday
);
router.post("/indoor-registeration/create", createIndoorRegisteration);
router.put("/indoor-registeration/update/:id", updateIndoorRegisteration);
router.delete("/indoor-registeration/cancel/:id", cancelIndoorRegisteration);
router.delete("/indoor-registeration/delete/:id", deleteIndoorRegisteration);

router.get(
  "/indoor-registeration/detail/:ipd_no",
  getIndoorRegisterationDetail
);

router.get(
  "/indoor-registeration/detail-list",
  getIndoorRegisterationDetailList
);

router.get(
  "/indoor-registeration-summary/detail-list",
  getIndoorRegisterationDetailListSummary
);


router.get(
  "/indoor-registeration-all/detail-list",
  getIndoorRegisterationDetailListAll
);


router.get(
  "/indoor-registeration-bill/detail-list",
  getIndoorRegisterationBillingDetail
);


router.get("/indoor-registeration/check-uhid", checkIndoorRegisterationUHID);
router.get("/indoor-registeration/status", getIndoorRegisterationStatus);
router.get("/indoor-registeration-latest-ipd", getLastInsertedIpdNo);

module.exports = router;
