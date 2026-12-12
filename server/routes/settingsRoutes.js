const express = require("express");
const ViewerSettings = require("../models/ViewerSettings");

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { backgroundColor, wireframe } = req.body;
    if (!/^#[0-9A-Fa-f]{6}$/.test(backgroundColor || "")) {
      return res.status(400).json({ message: "A valid hex backgroundColor is required." });
    }
    if (typeof wireframe !== "boolean") {
      return res.status(400).json({ message: "wireframe must be true or false." });
    }

    const settings = await ViewerSettings.create({ backgroundColor, wireframe });
    res.status(201).json({ message: "Settings saved successfully", settings });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const settings = await ViewerSettings.findOne().sort({ timestamp: -1 });
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;