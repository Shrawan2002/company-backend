const express = require("express");
const {
  createConsultantVisit,
  getAllConsultantVisit,
  updateConsultantVisit,
  cancelConsultantVisit,
  deleteConsultantVisit
} = require("../controllers/ConsultantVisitingController");

const router = express.Router();

router.post("/consultant-visiting/create", createConsultantVisit);
router.get("/consultant-visiting/list", getAllConsultantVisit);
router.put("/consultant-visiting/update/:id", updateConsultantVisit);
router.delete("/consultant-visiting/cancel/:id", cancelConsultantVisit);
router.delete("/consultant-visiting/delete/:id", deleteConsultantVisit);



module.exports = router;
