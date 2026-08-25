const mongoose = require("mongoose");
const config = require("./config")

async function startServer(app) {
  try {
    await mongoose.connect(config.databaseURI);
    console.log(`✅ Connected to MongoDB: ${mongoose.connection.name.toUpperCase()}`);

    app.listen(config.port, () => {
      console.log(`Server running on port ${config.port} 🔥`);
    });
  } catch (err) {
    console.error("❌ MongoDB connection failed:", err);
    process.exit(1);
  }
}

module.exports = startServer;
