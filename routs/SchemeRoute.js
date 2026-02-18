const express = require("express");
const {
  createGroup,
  allGroup,
  statusGroup,
  singleGroup,
  updateGroup,
} = require("../controllers/GroupController");
const {
  createScheme,
  allscheme,
  singlescheme,
  updatescheme,
  statusscheme,
} = require("../controllers/SchemeController");
const upload = require("../middleware/multer");

const router = express.Router();

router
  .route("/create-scheme")
  .post(upload.single("PATIENT_PHOTO"), createScheme);
router.route("/all-scheme").get(allscheme);
router
  .route("/update-scheme/:id")
  .put(statusscheme)
  .get(singlescheme)
  .post(upload.single("PATIENT_PHOTO"), updatescheme);
module.exports = router;
