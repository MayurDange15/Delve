import User from "../models/User.js";
import ResearchJob from "../models/ResearchJob.js";
import CreditTransaction from "../models/CreditTransaction.js";

export const getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalJobs = await ResearchJob.countDocuments();
    const transactions = await CreditTransaction.find().sort({ createdAt: -1 }).limit(20);
    const users = await User.find().select("-googleId").sort({ createdAt: -1 });

    const totalCreditsPurchased = await CreditTransaction.aggregate([      { $match: { type: "RECHARGE_PURCHASE" } },      { $group: { _id: null, total: { $sum: "$amount" } } }    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalJobs,
        totalRechargedCredits: totalCreditsPurchased[0]?.total || 0,
      },
      users,
      recentTransactions: transactions,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const adjustUserCredits = async (req, res) => {
  const { targetUserId, amount, reason } = req.body;
  if (!targetUserId || amount === undefined) {
    return res.status(400).json({ success: false, message: "User ID and amount are required" });
  }

  try {
    const user = await User.findByIdAndUpdate(
      targetUserId,
      { $inc: { creditBalance: amount } },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    await CreditTransaction.create({
      userId: targetUserId,
      type: amount >= 0 ? "ADMIN_GRANT" : "ADMIN_DEDUCT",
      amount,
      balanceAfter: user.creditBalance,
      description: reason || `Admin adjustment by ${req.adminUser.email}`,
    });

    return res.status(200).json({ success: true, user });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};