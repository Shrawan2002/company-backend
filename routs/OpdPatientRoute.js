const express = require("express");

const {
  createOpdPatient,
  allOpdPatient,
  singleOpdPatient,
  updateOpdPatient,
  statusOpdPatient,
} = require("../controllers/OpdPatientController");

const router = express.Router();
router
  .route("/create-opd-patient")
  .post(createOpdPatient);
router.route("/all-opd-patient").get(allOpdPatient);
router
  .route("/update-opd-patient/:id")
  .put(statusOpdPatient)
  .get(singleOpdPatient)
  .post(updateOpdPatient);
module.exports = router;
