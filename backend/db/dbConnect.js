const mongoose = require("mongoose");
require("dotenv").config();

async function dbConnect() {
  if (!process.env.DB_URL) {
    console.log("No DB_URL found in .env, using fallback modelData if needed.");
    return;
  }
  mongoose
    .connect(process.env.DB_URL, { serverSelectionTimeoutMS: 3000 })
    .then(() => {
      console.log("Successfully connected to MongoDB Atlas!");
    })
    .catch((error) => {
      console.log("Unable to connect to MongoDB Atlas (fallback to modelData active).");
    });
}

module.exports = dbConnect;
