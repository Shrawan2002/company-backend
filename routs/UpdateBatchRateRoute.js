const express = require("express");
const {
  createUpdateBatchRate,
} = require("../controllers/UpdateBatchRateController");
const router = express.Router();


router.post("/update-batch/create", createUpdateBatchRate);


module.exports = router;
