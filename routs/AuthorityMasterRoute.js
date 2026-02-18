const express = require("express");
const multer = require("multer");
const {
  createAuthority,
  getAllAuthority,
  updateAuthority,
  deleteauthority,
  getAuthoritydropdown,
  cancelAuthority,

} = require("../controllers/AuthorityMasterController");

const router = express.Router();
const upload = multer();
router.post("/authority-master/create", createAuthority);
router.get("/authority-master/list", getAllAuthority);
router.put("/authority-master/update/:id", updateAuthority);
router.delete("/authority-master/cancel/:id", cancelAuthority);
router.delete("/authority-master/delete/:id", deleteauthority);
router.get("/authority-master/dropdown", getAuthoritydropdown);


module.exports = router;
