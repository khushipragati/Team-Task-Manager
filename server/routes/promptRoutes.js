const express = require("express");
const router = express.Router();
const {
  createPrompt,
  getAllPrompts,
  getPromptById,
} = require("../controllers/promptController");
const { protect } = require("../middleware/authMiddleware");

router.use(protect); // All prompt routes require authentication

router.post("/", createPrompt);
router.get("/", getAllPrompts);
router.get("/:id", getPromptById);

module.exports = router;
