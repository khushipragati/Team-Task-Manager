const mongoose = require("mongoose");

// Each response represents one model's answer to the prompt.
// In a real RLHF pipeline, these would come from different checkpoints or models.
const responseSchema = new mongoose.Schema({
  content: {
    type: String,
    required: [true, "Response content is required"],
  },
  modelName: {
    type: String,
    required: [true, "Model name is required"],
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const promptSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: [true, "Prompt text is required"],
      trim: true,
    },
    // A prompt must have at least 2 responses to be useful for comparison
    responses: {
      type: [responseSchema],
      validate: {
        validator: (arr) => arr.length >= 2,
        message: "A prompt needs at least 2 responses for meaningful evaluation",
      },
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    tags: [String], // Optional labels like "coding", "reasoning", "safety"
  },
  { timestamps: true }
);

module.exports = mongoose.model("Prompt", promptSchema);
