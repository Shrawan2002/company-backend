const express = require("express");
const {
    createTrayRequest,
    getAllTrayRequest,
} = require("../controllers/CssdTrayRequestController");

const router = express.Router();

router.post("/tray-request/create", createTrayRequest);
router.get("/tray-request/list", getAllTrayRequest);


module.exports = router;
