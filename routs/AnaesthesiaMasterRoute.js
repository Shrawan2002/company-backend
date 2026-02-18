const express = require("express");
const {
  createAnaesthesia,
  getAllAnaesthesia,
  updateAnaesthesia,
  deleteAnaesthesia,
  getAnaesthesiaDropdown,
  cancelAnaesthesia,
} = require("../controllers/AnaesthesiaMasterContrller");

const router = express.Router();

router.post("/anaesthesia-master/create", createAnaesthesia);
router.get("/anaesthesia-master/list", getAllAnaesthesia);
router.put("/anaesthesia-master/update/:id", updateAnaesthesia);
router.delete("/anaesthesia-master/cancel/:id", cancelAnaesthesia);
router.delete("/anaesthesia-master/delete/:id", deleteAnaesthesia);
router.get("/anaesthesia-master/dropdown", getAnaesthesiaDropdown);

module.exports = router;
