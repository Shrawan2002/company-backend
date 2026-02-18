const express = require("express");
const {
  createOperationTheatre,
  getAllOperationTheatre,
  updateOperationtheatre,
  deleteOperationtheatre,
  getOperationtheatreDropdown,
  cancelOperationTheatre,
} = require("../controllers/OperationtheatreController");

const router = express.Router();

router.post("/operation-theatre/create", createOperationTheatre);
router.get("/operation-theatre/list", getAllOperationTheatre);
router.put("/operation-theatre/update/:id", updateOperationtheatre);
router.delete("/operation-theatre/delete/:id", deleteOperationtheatre);
router.delete("/operation-theatre/cancel/:id", cancelOperationTheatre);
router.get("/operation-theatre/dropdown", getOperationtheatreDropdown);

module.exports = router;
