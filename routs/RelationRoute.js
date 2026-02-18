const express = require("express");
const {
  createRelationMaster,
  getAllRelationMaster,
  updateRelationMaster,
  deleteRelationMaster,
  getRelationMasterDropdown,
  cancelRelationMaster,
} = require("../controllers/RelationController");

const router = express.Router();

router.post("/relation-master/create", createRelationMaster);
router.get("/relation-master/list", getAllRelationMaster);
router.put("/relation-master/update/:id", updateRelationMaster);
router.delete("/relation-master/cancel/:id", cancelRelationMaster);
router.delete("/relation-master/delete/:id", deleteRelationMaster);
router.get("/relation-master/dropdown", getRelationMasterDropdown);

module.exports = router;
