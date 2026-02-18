const express = require("express");
const {
  createPayment,
  allPayment,
  statusPayment,
  singlePayment,
  updatePayment,
} = require("../controllers/PaymentController");

const router = express.Router();

router.route("/create-payment").post(createPayment);
router.route("/all-payment").get(allPayment);
router.route("/update-payment/:id").put(statusPayment).get(singlePayment).post(updatePayment);
module.exports = router;
