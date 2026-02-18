const express = require("express");
const {
  createIndent,
  getAllIndent,
  AuthorizeIndent,
  getAllIndentIpdBilling,
  getAllIndentMedicineIssue,
  getAllIndentMedicineReturn,
} = require("../controllers/IndentRequisitionController");
const router = express.Router();
router.post("/indent/create", createIndent);
router.get("/indent/list", getAllIndent);
router.get("/indent-ipd-billing/lists", getAllIndentIpdBilling);
router.get("/indent-medicine-issue/lists", getAllIndentMedicineIssue);
router.get("/indent-medicine-returns/lists", getAllIndentMedicineReturn);
router.put("/indent/authorize/:id", AuthorizeIndent);

module.exports = router;
