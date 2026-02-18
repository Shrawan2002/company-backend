const express = require("express");
const {
    createTherapeutic,
    getAllTherapeutic,
    updateTheraPeutic,
    getTherapeuticDropdown,
    deleteTherapeutic,
    cancelTherapeutic
} = require("../controllers/TherapeuticController");

const router = express.Router();

router.post("/pharmacy-therapeutic/create", createTherapeutic);
router.get("/pharmacy-therapeutic/list", getAllTherapeutic);
router.put("/pharmacy-therapeutic/update/:id", updateTheraPeutic);
router.get("/pharmacy-therapeutic/dropdown", getTherapeuticDropdown);
router.delete("/pharmacy-therapeutic/cancel/:id", cancelTherapeutic);
router.delete("/pharmacy-therapeutic/delete/:id", deleteTherapeutic);

module.exports = router;
