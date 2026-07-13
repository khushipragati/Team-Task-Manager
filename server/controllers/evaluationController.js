const Evaluation = require("../models/Evaluation");
const Prompt = require("../models/Prompt");

// POST /api/evaluations — submit an evaluation for a prompt
const submitEvaluation = async (req, res) => {
  const { promptId, ratings, bestResponseIndex, feedback } = req.body;

  if (!promptId || !ratings || bestResponseIndex === undefined) {
    return res.status(400).json({
      message: "promptId, ratings, and bestResponseIndex are all required",
    });
  }

  // Make sure the prompt actually exists
  const prompt = await Prompt.findById(promptId);
  if (!prompt) {
    return res.status(404).json({ message: "Prompt not found" });
  }

  // Validate rating values — all must be 1–5
  for (const r of ratings) {
    const fields = ["accuracy", "relevance", "coherence", "safety"];
    for (const f of fields) {
      if (r[f] < 1 || r[f] > 5) {
        return res.status(400).json({
          message: `Rating for "${f}" must be between 1 and 5`,
        });
      }
    }
  }

  // Validate bestResponseIndex is within range
  if (bestResponseIndex < 0 || bestResponseIndex >= prompt.responses.length) {
    return res.status(400).json({ message: "Invalid bestResponseIndex" });
  }

  try {
    const evaluation = await Evaluation.create({
      promptId,
      evaluatorId: req.user._id,
      ratings,
      bestResponseIndex,
      feedback: feedback || "",
    });

    await evaluation.populate("evaluatorId", "name email role");
    res.status(201).json(evaluation);
  } catch (err) {
    // Duplicate key = this evaluator already submitted for this prompt
    if (err.code === 11000) {
      return res.status(409).json({
        message: "You have already submitted an evaluation for this prompt",
      });
    }
    res.status(500).json({ message: "Failed to submit evaluation", error: err.message });
  }
};

// GET /api/evaluations/prompt/:promptId — all evaluations for a specific prompt
const getEvaluationsByPrompt = async (req, res) => {
  try {
    const evaluations = await Evaluation.find({ promptId: req.params.promptId })
      .populate("evaluatorId", "name email role")
      .sort({ createdAt: -1 });

    res.json(evaluations);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch evaluations", error: err.message });
  }
};

// GET /api/evaluations/stats — aggregate stats for the dashboard
const getDashboardStats = async (req, res) => {
  try {
    const totalPrompts = await Prompt.countDocuments();
    const totalEvaluations = await Evaluation.countDocuments();

    // Grab all evaluations to compute average scores across the board
    const allEvaluations = await Evaluation.find().populate(
      "evaluatorId",
      "name"
    );

    // Flatten all ratings and compute per-dimension averages
    let totals = { accuracy: 0, relevance: 0, coherence: 0, safety: 0 };
    let ratingCount = 0;

    for (const ev of allEvaluations) {
      for (const r of ev.ratings) {
        totals.accuracy += r.accuracy;
        totals.relevance += r.relevance;
        totals.coherence += r.coherence;
        totals.safety += r.safety;
        ratingCount++;
      }
    }

    const avg = (val) =>
      ratingCount > 0 ? (val / ratingCount).toFixed(2) : "0.00";

    const averageScores = {
      accuracy: avg(totals.accuracy),
      relevance: avg(totals.relevance),
      coherence: avg(totals.coherence),
      safety: avg(totals.safety),
    };

    // Recent evaluations for the dashboard feed
    const recentEvaluations = await Evaluation.find()
      .populate("evaluatorId", "name role")
      .populate("promptId", "text")
      .sort({ createdAt: -1 })
      .limit(8);

    res.json({
      totalPrompts,
      totalEvaluations,
      averageScores,
      recentEvaluations,
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to load stats", error: err.message });
  }
};

// GET /api/evaluations/export — reviewer-only export of all evaluations as JSON
const exportEvaluations = async (req, res) => {
  try {
    const evaluations = await Evaluation.find()
      .populate("evaluatorId", "name email role")
      .populate("promptId", "text responses")
      .sort({ createdAt: -1 });

    // Set headers so the browser triggers a download
    res.setHeader("Content-Disposition", "attachment; filename=evaluations_export.json");
    res.setHeader("Content-Type", "application/json");
    res.json(evaluations);
  } catch (err) {
    res.status(500).json({ message: "Export failed", error: err.message });
  }
};

module.exports = {
  submitEvaluation,
  getEvaluationsByPrompt,
  getDashboardStats,
  exportEvaluations,
};
