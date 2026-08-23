import mongoose from "mongoose";

const citationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  url: { type: String, required: true },
  snippet: { type: String, default: "" },
  verified: { type: Boolean, default: false },
});

const executionStepSchema = new mongoose.Schema({
  agent: {
    type: String,
    required: true,
    enum: ["Researcher", "Reviewer", "Writer", "Verifier", "System"],
  },
  stepName: { type: String, required: true },
  status: {
    type: String,
    enum: ["started", "in_progress", "completed", "failed"],
    default: "completed",
  },
  payload: { type: mongoose.Schema.Types.Mixed },
  timestamp: { type: Date, default: Date.now },
});

const researchJobSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    workflow: {
      type: String,
      required: true,
      enum: [
        "deepResearch",
        "autoresearch",
        "literatureReview",
        "biomedicalLit",
        "paperRank",
        "codeAuditReplication",
        "mlTrainingRecipe",
        "sourceComparison",
        "draftWriting",
        "watch",
        "groundedQA",
      ],
      index: true,
    },
    title: { type: String, required: true, trim: true },
    query: { type: String, required: true },
    targetLanguage: { type: String, default: "en" },
    creditCost: { type: Number, required: true },
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed"],
      default: "pending",
      index: true,
    },
    steps: [executionStepSchema],
    finalReport: { type: String, default: "" },
    citations: [citationSchema],
    errorDetails: { type: String, default: null },
  },
  {
    timestamps: true,
  },
);

researchJobSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model("ResearchJob", researchJobSchema);
