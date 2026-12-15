const { connectSupabase } = require("../models/supabaseModel");
const { ensureBuckets } = require("../utils/imageStorage");

const connectDB = async () => {
  try {
    await connectSupabase();
    await ensureBuckets();
  } catch (error) {
    console.error(`Supabase connection failed: ${error.message}`);
    throw error;
  }
};

module.exports = connectDB;
