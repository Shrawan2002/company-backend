const express = require("express");
const {
    createAccountGroups,
    getAllAccountGroups,
    updateAccountGroups,
    deleteAccountGroups,
    cancelAccountGroups,
    getAccountGroupsDropdown,
} = require("../controllers/AccountGroupsController");

const router = express.Router();

router.post("/account-groups/create", createAccountGroups);
router.get("/account-groups/list", getAllAccountGroups);
router.put("/account-groups/update/:id", updateAccountGroups);
router.delete("/account-groups/cancel/:id", cancelAccountGroups);
router.delete("/account-groups/delete/:id", deleteAccountGroups);
router.get("/account-groups/dropdown", getAccountGroupsDropdown);

module.exports = router;
