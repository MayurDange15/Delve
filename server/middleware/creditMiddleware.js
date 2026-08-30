import mongoose from "mongoose";
import User from "../models/User.js";
import CreditTransaction from "../models/CreditTransaction.js";

export const WORKFLOW_COSTS = {
  deepResearch: 25,
  autoresearch: 25,
  literatureReview: 10,
  biomedicalLit: 10,
  paperRank: 10,
  codeAuditReplication: 15,
  mlTrainingRecipe: 15,
  sourceComparison: 8,
  draftWriting: 8,
  watch: 8,
  groundedQA: 2,
};

const inMemoryDemoBalances = new Map();

export const checkAndDeductCredits = async (req, res, next) => {
  const { workflow } = req.body;
  const userId = req.user?.id || "demo_user";

  if (!workflow || !WORKFLOW_COSTS[workflow]) {
    return res.status(400).json({
      success: false,
      message: `Invalid workflow specified. Valid options: ${Object.keys(WORKFLOW_COSTS).join(", ")}`,
    });
  }

  const cost = WORKFLOW_COSTS[workflow];

  // If MongoDB is not connected (e.g. running in demo/offline mode before .env)
  if (mongoose.connection.readyState !== 1) {
    const currentBalance = inMemoryDemoBalances.has(userId)
      ? inMemoryDemoBalances.get(userId)
      : 100;

    if (currentBalance < cost) {
      return res.status(402).json({
        success: false,
        message: "Insufficient credit balance in demo session.",
        requiredCredits: cost,
        currentBalance,
        rechargeTiers: [
          { name: "Starter", priceINR: 499, priceUSD: 7, credits: 200 },
          { name: "Pro", priceINR: 1499, priceUSD: 20, credits: 750 },
          { name: "Scholar", priceINR: 2999, priceUSD: 40, credits: 1800 },
        ],
      });
    }

    const newBalance = currentBalance - cost;
    inMemoryDemoBalances.set(userId, newBalance);

    req.deductedCost = cost;
    req.remainingCredits = newBalance;
    return next();
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const user = await User.findOneAndUpdate(
      { _id: userId, creditBalance: { $gte: cost } },
      { $inc: { creditBalance: -cost } },
      { new: true, session },
    );

    if (!user) {
      await session.abortTransaction();
      session.endSession();

      const currentUser = await User.findById(userId);
      return res.status(402).json({
        success: false,
        message: "Insufficient credit balance.",
        requiredCredits: cost,
        currentBalance: currentUser ? currentUser.creditBalance : 0,
        rechargeTiers: [
          { name: "Starter", priceINR: 499, priceUSD: 7, credits: 200 },
          { name: "Pro", priceINR: 1499, priceUSD: 20, credits: 750 },
          { name: "Scholar", priceINR: 2999, priceUSD: 40, credits: 1800 },
        ],
      });
    }

    await CreditTransaction.create(
      [
        {
          userId: user._id,
          type: "JOB_DEDUCTION",
          amount: -cost,
          balanceAfter: user.creditBalance,
          description: `Credit deduction for workflow execution: ${workflow}`,
        },
      ],
      { session },
    );

    await session.commitTransaction();
    session.endSession();

    req.deductedCost = cost;
    req.remainingCredits = user.creditBalance;
    next();
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    session.endSession();
    return res.status(500).json({
      success: false,
      message: "Credit verification failed",
      error: error.message,
    });
  }
};
