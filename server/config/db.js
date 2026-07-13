const mongoose = require("mongoose");

// Connect to MongoDB and log the result clearly
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`❌ MongoDB connection failed: ${err.message}`);
    process.exit(1); // Kill the process — no point running without a DB
  }
};

module.exports = connectDB;
