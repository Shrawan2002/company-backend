const express = require("express");
const {
  createUserAuthority,
  getUserAuthorityList,
  updateUserAuthority,
  deleteUserAuthority,
  cancelUserAuthority,
} = require("../controllers/LabUserAuthorityMasterController");
const router = express.Router();

router.get("/lab-user-authority-master/list", getUserAuthorityList);
router.post("/lab-user-authority-master/create", createUserAuthority);
router.put("/lab-user-authority-master/update/:id", updateUserAuthority);
router.delete("/lab-user-authority-master/delete/:id", deleteUserAuthority);
router.delete("/lab-user-authority-master/cancel/:id", cancelUserAuthority);


module.exports = router;
