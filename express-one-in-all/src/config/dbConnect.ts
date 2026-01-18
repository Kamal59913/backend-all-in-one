import mongoose from "mongoose";
import { config } from "dotenv";

config();

const dbConnect = async () => {
  const url: string = process.env.MONGO_URL || "";

  if (!url) {
    throw new Error(
      "MONGO_URL is not defined in environment variables. Please check your .env file."
    );
  }

  try {
    await mongoose.connect(url);
    console.log("✅ MongoDB connected successfully");
  } catch (err) {
    console.error("❌ MongoDB connection error details:", err);
    throw err; // Critical: throw to stop execution if DB connection fails
  }
};

export default dbConnect;
