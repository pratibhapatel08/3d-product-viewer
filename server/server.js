require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const connectDB = require("./config/db");

const app = express();
const PORT = process.env.PORT || 5000;
const uploadDir = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

app.use(cors({
  origin: process.env.CLIENT_ORIGIN
    ? process.env.CLIENT_ORIGIN.split(",").map((value) => value.trim())
    : true
}));
app.use(express.json());
app.use("/uploads", express.static(uploadDir));

app.get("/", (req, res) => res.json({ message: "3D Product Viewer API is running" }));
app.use("/api/models", require("./routes/modelRoutes"));
app.use("/api/settings", require("./routes/settingsRoutes"));

app.use((error, req, res, next) => {
  const status = error instanceof require("multer").MulterError ? 400 : 400;
  res.status(status).json({ message: error.message || "Request failed" });
});

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
});