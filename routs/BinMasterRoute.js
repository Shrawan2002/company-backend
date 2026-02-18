const express = require("express");
const {
  createBinMaster,
  getAllbin,
  updateBin,
  deleteBin,
  getBindropdown,
  cancelBin,
} = require("../controllers/BinMasterController");

const router = express.Router();

router.post("/binn/create", createBinMaster);
router.get("/binn/list", getAllbin);
router.put("/binn/update/:id", updateBin);
router.delete("/binn/cancel/:id", cancelBin);
router.delete("/binn/delete/:id", deleteBin);
router.get("/binn/dropdown", getBindropdown);

module.exports = router;
