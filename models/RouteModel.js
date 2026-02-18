const mongoose = require("mongoose");

const routeSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ["group", "hospital", "pharmacy", "lab"],
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  route: String,
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "routes",
  },
  grandParent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "routes",
  },
});
