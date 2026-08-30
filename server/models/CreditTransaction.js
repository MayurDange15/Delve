import mongoose from "mongoose";

const creditTransactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      required: true,
      enum: [
        "SIGNUP_BONUS",
        "JOB_DEDUCTION",
        "RECHARGE_PURCHASE",
        "JOB_REFUND",
        "ADMIN_GRANT",
        "ADMIN_DEDUCT",
      ],
    },
    amount: {
      type: Number,
      required: true,
    },
    balanceAfter: {
      type: Number,
      required: true,
    },
    referenceId: {
      type: String,
      default: null,
    },
    description: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

creditTransactionSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model("CreditTransaction", creditTransactionSchema);
