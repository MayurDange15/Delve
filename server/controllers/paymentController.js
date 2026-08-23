import crypto from "crypto";
import mongoose from "mongoose";
import { razorpayInstance } from "../config/razorpay.js";
import User from "../models/User.js";
import CreditTransaction from "../models/CreditTransaction.js";

export const RECHARGE_TIERS = {
  starter: {
    id: "starter",
    name: "Starter Pack",
    amountINR: 499,
    credits: 200,
  },
  pro: { id: "pro", name: "Pro Pack", amountINR: 1499, credits: 750 },
  scholar: {
    id: "scholar",
    name: "Scholar/Power Pack",
    amountINR: 2999,
    credits: 1800,
  },
};

export const createOrder = async (req, res) => {
  try {
    const { tierKey } = req.body;
    const tier = RECHARGE_TIERS[tierKey];

    if (!tier) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid recharge tier selected" });
    }

    const options = {
      amount: tier.amountINR * 100, // Amount in paise
      currency: "INR",
      receipt: `rcpt_${req.user.id.slice(-6)}_${Date.now()}`,
      notes: {
        userId: req.user.id,
        tierKey,
        creditsAllocated: tier.credits,
      },
    };

    const order = await razorpayInstance.orders.create(options);

    return res.status(200).json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      tier: tier.name,
      credits: tier.credits,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error("Razorpay Order Creation Error:", error);
    return res
      .status(500)
      .json({
        success: false,
        message: "Failed to initiate order",
        error: error.message,
      });
  }
};

export const handleWebhook = async (req, res) => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const signature = req.headers["x-razorpay-signature"];

  if (!signature) {
    return res
      .status(400)
      .json({ success: false, message: "Missing signature header" });
  }

  const expectedSignature = crypto
    .createHmac("sha256", webhookSecret)
    .update(JSON.stringify(req.body))
    .digest("hex");

  if (signature !== expectedSignature) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid signature payload" });
  }

  const { event, payload } = req.body;

  if (event === "order.paid" || event === "payment.captured") {
    const entity = payload.payment.entity;
    const notes = entity.notes;

    if (!notes || !notes.userId || !notes.tierKey) {
      return res.status(200).json({ status: "ignored_missing_notes" });
    }

    const userId = notes.userId;
    const tier = RECHARGE_TIERS[notes.tierKey];

    if (!tier) {
      return res
        .status(400)
        .json({ success: false, message: "Unknown tier in payload" });
    }

    const existingTx = await CreditTransaction.findOne({
      referenceId: entity.id,
    });
    if (existingTx) {
      return res.status(200).json({ status: "already_processed" });
    }

    const session = await mongoose.startSession();

    try {
      session.startTransaction();

      const user = await User.findByIdAndUpdate(
        userId,
        {
          $inc: {
            creditBalance: tier.credits,
            lifetimeCreditsEarned: tier.credits,
          },
        },
        { new: true, session },
      );

      await CreditTransaction.create(
        [
          {
            userId,
            type: "RECHARGE_PURCHASE",
            amount: tier.credits,
            balanceAfter: user.creditBalance,
            referenceId: entity.id,
            description: `Purchased ${tier.name} (${tier.credits} Credits) via Razorpay`,
          },
        ],
        { session },
      );

      await session.commitTransaction();
      session.endSession();

      return res
        .status(200)
        .json({ success: true, message: "Credits recharged successfully" });
    } catch (error) {
      if (session.inTransaction()) {
        await session.abortTransaction();
      }
      session.endSession();
      console.error("Webhook Credit Allocation Error:", error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  return res.status(200).json({ status: "event_ignored" });
};
