const express = require("express");
const {
    createtray,
    gettrayDropdown,
    updateTray,
    deletetray,
    gettraylist,
} = require("../controllers/TrayAssembleController");

const router = express.Router();

router.post("/tray/create", createtray);
router.get("/tray/list", gettraylist);
router.put("/tray/update/:id", updateTray);
router.delete("/tray/delete/:id", deletetray);
router.get("/tray/dropdown", gettrayDropdown);

module.exports = router;
