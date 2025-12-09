// db.js
import mongoose from "mongoose";
import Shop from "../models/shop.model.js";

const connectDb = async () => {
  try {
    // MongoDB se connect karo (without deprecated options)
    await mongoose.connect(process.env.MONGODB_URL);

    const shop = await Shop.find({ owner: "6910deaa198910383239ac77" });
    console.log("Shop for this owner:", shop);

    console.log("✅ MongoDB Connected Successfully...");
  } catch (error) {
    console.error("❌ MongoDB Connection Error:", error.message);
    process.exit(1); // Server ko band kar de agar DB connect nahi hua
  }
};

export default connectDb;
