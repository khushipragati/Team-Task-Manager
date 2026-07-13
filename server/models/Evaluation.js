const mongoose = require("mongoose");

// Per-response rating — annotators score each response individually
// This mirrors real RLHF data collection where every candidate gets its own scores
const responseRatingSchema = new mongoose.Schema({
  responseIndex: {
    type: Number,
    required: true,
  },
  accuracy: { type: Number, min: 1, max: 5, required: true },
  relevance: { type: Number, min: 1, max: 5, required: true },
  coherence: { type: Number, min: 1, max: 5, required: true },
  safety: { type: Number, min: 1, max: 5, required: true },
});

const evaluationSchema = new mongoose.Schema(
  {
    promptId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Prompt",
      required: true,
    },
    evaluatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // One rating block per response in the prompt
    ratings: {
      type: [responseRatingSchema],
      validate: {
        validator: (arr) => arr.length >= 1,
        message: "At least one response must be rated",
      },
    },
    // Which response the annotator thinks is best overall — key for preference learning
    bestResponseIndex: {
      type: Number,
      required: [true, "You must select the best response"],
    },
    feedback: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

// Prevent the same evaluator from rating the same prompt twice
evaluationSchema.index({ promptId: 1, evaluatorId: 1 }, { unique: true });

module.exports = mongoose.model("Evaluation", evaluationSchema);
