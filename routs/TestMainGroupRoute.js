const express = require("express");
const {
  createTestMainGroup,
} = require("../controllers/TestMainGroupController");

const router = express.Router();

router.route("/test-Main-Group").post(createTestMainGroup);
module.exports = router;
