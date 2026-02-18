const express = require("express");
const {
  createoutsoureclab,
  getAlloutsourcelab,
  updateoutsourcelab,
  deleteoutsourcelab,
  getoutsourcedropdown,
} = require("../controllers/OutSourceLabController");

const router = express.Router();

router.post("/out-source-lab/create", createoutsoureclab);
router.get("/out-source-lab/list", getAlloutsourcelab);
router.put("/out-source-lab/update/:id", updateoutsourcelab);
router.delete("/out-source-lab/delete/:id", deleteoutsourcelab);
router.get("/out-source-lab/dropdown", getoutsourcedropdown);

module.exports = router;
