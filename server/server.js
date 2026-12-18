const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
const taskRoutes = require("./routes/tasks");
const authRoutes = require("./routes/auth");
app.use("/api/auth", authRoutes);
app.use("/api/task", taskRoutes);

// Test route
app.get("/", (req, res) => {
  res.send("Student Task Manager API is running!");
});

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI, 
    {family: 4})
  .then(() => {
    console.log("MongoDB Connected Successfully");

    app.listen(process.env.PORT || 5000, () => {
      console.log(`Server running on port ${process.env.PORT || 5000}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
