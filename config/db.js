const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/campus_lost_and_found';
  
  try {
    console.log(`📡 Attempting connection to MongoDB at: ${uri.replace(/\/\/.*@/, '//<credentials>@')}`);
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500 // Quick timeout so we don't hang if offline
    });
    isConnected = true;
    console.log(`✅ MongoDB Connected Successfully: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.warn(`⚠️ Warning: MongoDB connection failed (${error.message}).`);
    console.warn(`💡 Tip: To use MongoDB Atlas, set MONGODB_URI in .env file.`);
    isConnected = false;
    return false;
  }
};

const getDBStatus = () => {
  return {
    connected: isConnected,
    state: mongoose.connection.readyState,
    host: mongoose.connection.host || 'none'
  };
};

module.exports = { connectDB, getDBStatus };
