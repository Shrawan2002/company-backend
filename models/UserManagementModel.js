const { Schema, model } = require("mongoose");

const userManagementSchema = new Schema({
  first_name: { type: String, required: true },
  last_name: { type: String, required: true },
  emp_id: { type: String, unique: true, required: true },
  username: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  email: { type: String, required: true },
  designation: { type: String, required: true },
  role: { type: Schema.Types.ObjectId, ref: "rolemaster", required: true },
  mobile: { type: String, required: true },
  type: {
    type: String,
    enum: ["group", "hospital", "pharmacy", "lab"],
    required: true,
  },
  status: {
    type: String,
    enum: ["active", "inactive"],
    required: true,
  },
  createdAt: {
    type: Date,
    required: true,
  },
});

module.exports = model("usermanagement", userManagementSchema);
