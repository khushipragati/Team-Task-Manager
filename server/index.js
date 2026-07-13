require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const promptRoutes = require("./routes/promptRoutes");
const evaluationRoutes = require("./routes/evaluationRoutes");

const app = express();

// Connect to MongoDB before accepting any requests
connectDB();

app.use(cors());
app.use(express.json());

// Route mounting
app.use("/api/auth", authRoutes);
app.use("/api/prompts", promptRoutes);
app.use("/api/evaluations", evaluationRoutes);

// Health check — useful for deployment probes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Catch-all 404 for unknown routes
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
