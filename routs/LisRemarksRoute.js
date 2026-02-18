const express = require("express");
const {
  createremarks,
  getAllremarks,
  updateremarks,
  deleteremarks,
  getremarksdropdown,
} = require("../controllers/LisRemarksController");

const router = express.Router();

router.post("/lis-remarks/create", createremarks);
router.get("/lis-remarks/list", getAllremarks);
router.put("/lis-remarks/update/:id", updateremarks);
router.delete("/lis-remarks/delete/:id", deleteremarks);
router.get("/lis-remarks/dropdown", getremarksdropdown);

module.exports = router;
