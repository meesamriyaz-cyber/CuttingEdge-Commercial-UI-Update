import mongoose from "mongoose";

// CRITICAL: fail fast when database is offline instead of hanging requests
mongoose.set("bufferCommands", false);

const connectDB = async () => {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) {
    console.warn("MongoDB not configured (MONGO_URI missing) — running with database offline");
    return false;
  }

  try {
    const connection = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log("MongoDB connected: " + connection.connection.host);
    return true;
  } catch (err) {
    console.warn("MongoDB not connected — some features may not work:", err.message);
    return false;
  }
};

export default connectDB;