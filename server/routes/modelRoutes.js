const express = require("express");
const multer = require("multer");
const path = require("path");

const router = express.Router();
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, path.join(__dirname, "../uploads")),
    filename: (req, file, cb) => {
      const safeName = path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, "_");
      cb(null, `${Date.now()}-${safeName}`);
    }
  }),
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === ".glb" || ext === ".gltf") return cb(null, true);
    cb(new Error("Only .glb and .gltf files are allowed"));
  }
});

router.post("/upload", upload.single("model"), (req, res) => {
  if (!req.file) return res.status(400).json({ message: "Please select a model file." });

  res.status(201).json({
    message: "Model uploaded successfully",
    fileUrl: `${req.protocol}://${req.get("host")}/uploads/${encodeURIComponent(req.file.filename)}`,
    filename: req.file.filename
  });
});

module.exports = router;