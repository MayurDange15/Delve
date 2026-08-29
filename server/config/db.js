import mongoose from "mongoose";

export const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.warn(
      "MONGO_URI not set. Running in in-memory / demo mode without persistent MongoDB database.",
    );
    return;
  }
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(
      `Warning: MongoDB connection failed (${error.message}). Continuing in demo mode.`,
    );
  }
};
