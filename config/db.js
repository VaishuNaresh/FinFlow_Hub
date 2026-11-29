import mongoose from "mongoose";

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing from backend .env");
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");
  } catch (error) {
    const message = String(error.message || error).replace(
      /mongodb(\+srv)?:\/\/[^@\s]+@/g,
      "mongodb$1://***@"
    );
    console.error("MongoDB connection failed:", message);
    process.exit(1);
  }
};

export default connectDB;
