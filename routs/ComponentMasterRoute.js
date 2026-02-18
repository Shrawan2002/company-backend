const express = require("express");
const {
  createcomponent,
  getAllComponent,
  updatecomponent,
  deletecomponent,
  getcomponentdropdown,
  cancelcomponent,
} = require("../controllers/ComponentMasterController");

const router = express.Router();

router.post("/component/create", createcomponent);
router.get("/component/list", getAllComponent);
router.put("/component/update/:id", updatecomponent);
router.delete("/component/cancel/:id", cancelcomponent);
router.delete("/component/delete/:id", deletecomponent);
router.get("/component/dropdown", getcomponentdropdown);

module.exports = router;
