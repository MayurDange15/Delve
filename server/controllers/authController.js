import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";
import CreditTransaction from "../models/CreditTransaction.js";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const INITIAL_SIGNUP_CREDITS = 50;

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: "1d",
  });
};

export const googleAuth = async (req, res) => {
  const { credential } = req.body;

  if (!credential) {
    return res
      .status(400)
      .json({ success: false, message: "Google credential token is required" });
  }

  let session = null;
  try {
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const { sub: googleId, email, name, picture } = ticket.getPayload();

    let user = await User.findOne({ googleId });

    if (!user) {
      session = await mongoose.startSession();
      session.startTransaction();

      user = new User({
        googleId,
        email,
        displayName: name,
        avatarUrl: picture,
        creditBalance: INITIAL_SIGNUP_CREDITS,
        lifetimeCreditsEarned: INITIAL_SIGNUP_CREDITS,
      });

      await user.save({ session });

      await CreditTransaction.create(
        [
          {
            userId: user._id,
            type: "SIGNUP_BONUS",
            amount: INITIAL_SIGNUP_CREDITS,
            balanceAfter: INITIAL_SIGNUP_CREDITS,
            description: "Welcome bonus on initial Google registration",
          },
        ],
        { session },
      );

      await session.commitTransaction();
      session.endSession();
    }

    const token = generateToken(user._id);

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 1 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        displayName: user.displayName,
        email: user.email,
        avatarUrl: user.avatarUrl,
        creditBalance: user.creditBalance,
        role: user.role,
      },
    });
  } catch (error) {
    if (session) {
      await session.abortTransaction();
      session.endSession();
    }
    console.error("Google Auth Error:", error);
    return res.status(401).json({
      success: false,
      message: "Authentication failed",
      error: error.message,
    });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-googleId");
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    return res.status(200).json({ success: true, user });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const logout = async (req, res) => {
  res.clearCookie("token");
  return res
    .status(200)
    .json({ success: true, message: "Logged out successfully" });
};
