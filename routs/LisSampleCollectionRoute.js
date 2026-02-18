const express = require("express");
const {
  createSampleCollection,
  getAllSampleCollection,
} = require("../controllers/LisSampleCollectionController");

const router = express.Router();

router.post("/lis-sample-collection/create", createSampleCollection);
router.get("/lis-sample-collection/list", getAllSampleCollection);

module.exports = router;
