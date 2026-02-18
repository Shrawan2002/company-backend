const mongoose = require("mongoose");

const roleSchema = new mongoose.Schema({
  role: { type: String, default: "subadmin" }, // Default role for new roles
  permissions: { type: [String], default: [] }, // Default empty array for permissions
});

const Role = mongoose.model("rolemaster", roleSchema);

module.exports = Role;
