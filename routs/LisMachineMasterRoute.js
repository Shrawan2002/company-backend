const express = require("express");
const {
  createmachine,
  getAllmachine,
  updatemachine,
  deletemachine,
  getmachinedropdown,
} = require("../controllers/LisMachineMasterController");

const router = express.Router();

router.post("/lis-machine/create", createmachine);
router.get("/lis-machine/list", getAllmachine);
router.put("/lis-machine/update/:id", updatemachine);
router.delete("/lis-machine/delete/:id", deletemachine);
router.get("/lis-machine/dropdown", getmachinedropdown);

module.exports = router;
