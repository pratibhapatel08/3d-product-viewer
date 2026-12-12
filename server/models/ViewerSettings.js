const mongoose = require("mongoose");

const viewerSettingsSchema = new mongoose.Schema({
  backgroundColor: {
    type: String,
    default: "#20242c",
    match: /^#[0-9A-Fa-f]{6}$/
  },
  wireframe: {
    type: Boolean,
    default: false
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("ViewerSettings", viewerSettingsSchema);