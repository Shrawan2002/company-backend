const express = require("express");
const {
  createRankMaster,
  getAllRankMaster,
  updateRankMaster,
  deleteRankMaster,
  getRankMasterDropdown,
} = require("../controllers/RankMasterController");

const router = express.Router();

router.post("/rank-master/create", createRankMaster);
router.get("/rank-master/list", getAllRankMaster);
router.put("/rank-master/update/:id", updateRankMaster);
router.delete("/rank-master/delete/:id", deleteRankMaster);
router.get("/rank-master/dropdown", getRankMasterDropdown);

module.exports = router;
