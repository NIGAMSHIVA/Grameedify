const mongoose = require("mongoose");

async function connectDB(mongoUrl) {
  mongoose.set("strictQuery", true);
  await mongoose.connect(mongoUrl);
  console.log("✅ MongoDB connected");
}

module.exports = { connectDB };