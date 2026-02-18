const express = require("express");
const {
  createCancelIpdIndent,
  getAllIndentCancel
} = require("../controllers/IpdIndentCancelController");
const router = express.Router();
router.post("/ipd-indent-cancel/create", createCancelIpdIndent);
router.get("/ipd-indent-cancel/list", getAllIndentCancel);


module.exports = router;
