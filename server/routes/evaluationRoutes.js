const express = require("express");
const router = express.Router();
const {
  submitEvaluation,
  getEvaluationsByPrompt,
  getDashboardStats,
  exportEvaluations,
} = require("../controllers/evaluationController");
const { protect, reviewerOnly } = require("../middleware/authMiddleware");

router.use(protect);

router.post("/", submitEvaluation);
router.get("/stats", getDashboardStats);
router.get("/export", reviewerOnly, exportEvaluations); // Reviewers only
router.get("/prompt/:promptId", getEvaluationsByPrompt);

module.exports = router;
