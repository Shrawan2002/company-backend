const express = require("express");
const {
    createPrintLayout,
    getAllImages,
    getSingleImage
} = require("../controllers/PrintLayoutController");

const router = express.Router();

router.post("/print-layout/create", createPrintLayout);
router.get("/print-layout/list", getAllImages);
router.get('/print-layout/single/:id', getSingleImage);

module.exports = router;
