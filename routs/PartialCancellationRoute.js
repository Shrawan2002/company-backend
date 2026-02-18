const express = require("express");
const {
  createPartialCancellationOpdService,
  createPartialCancellationIpdService,
  getAllPartialCancellation,
} = require("../controllers/PartialCancellationController");

const router = express.Router();

router.post("/partial-cancellation-opd-billing/create", createPartialCancellationOpdService);
router.post("/partial-cancellation-ipd-billing/create", createPartialCancellationIpdService);
router.get("/partial-cancellation/list", getAllPartialCancellation);



module.exports = router;
