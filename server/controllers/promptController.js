const Prompt = require("../models/Prompt");
const Evaluation = require("../models/Evaluation");

// POST /api/prompts — create a new prompt with responses
const createPrompt = async (req, res) => {
  const { text, responses, tags } = req.body;

  if (!text || !responses || responses.length < 2) {
    return res.status(400).json({
      message: "A prompt needs text and at least 2 responses",
    });
  }

  // Validate that every response has content and a model name
  const invalid = responses.some((r) => !r.content || !r.modelName);
  if (invalid) {
    return res.status(400).json({
      message: "Each response must include content and a model name",
    });
  }

  try {
    const prompt = await Prompt.create({
      text,
      responses,
      tags: tags || [],
      createdBy: req.user._id,
    });
    res.status(201).json(prompt);
  } catch (err) {
    res.status(500).json({ message: "Failed to create prompt", error: err.message });
  }
};

// GET /api/prompts — fetch all prompts with creator info
const getAllPrompts = async (req, res) => {
  try {
    const prompts = await Prompt.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });
    res.json(prompts);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch prompts", error: err.message });
  }
};

// GET /api/prompts/:id — single prompt with its evaluation count
const getPromptById = async (req, res) => {
  try {
    const prompt = await Prompt.findById(req.params.id).populate(
      "createdBy",
      "name email"
    );

    if (!prompt) {
      return res.status(404).json({ message: "Prompt not found" });
    }

    // Check if this evaluator already submitted for this prompt
    const alreadyEvaluated = await Evaluation.findOne({
      promptId: prompt._id,
      evaluatorId: req.user._id,
    });

    res.json({ prompt, alreadyEvaluated: !!alreadyEvaluated });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch prompt", error: err.message });
  }
};

module.exports = { createPrompt, getAllPrompts, getPromptById };
