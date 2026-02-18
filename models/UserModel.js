const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    first_name: { type: String, required: true },
    last_name: { type: String },
    emp_id: { type: String, unique: true },
    username: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    email: { type: String },
    designation: { type: String },
    roleId: { type: mongoose.Schema.Types.ObjectId, ref: "rolemaster" },
    SuperAdminId: { type: mongoose.Schema.Types.ObjectId, ref: "AdminUser" },
    mobile: { type: String },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("user", userSchema);

module.exports = User;
