import dotenv from "dotenv";
import express from "express";
import cors from "cors";

import roleMiddleware from "./middleware/role.middleware.js";
import authMiddleware from "./middleware/auth.middleware.js";

import authRoutes from "./routes/auth.routes.js";
import inventoryRoutes from "./routes/inventory.routes.js";
import prescriptionRoutes from "./routes/prescription.routes.js";
import reminderRoutes from "./routes/reminder.routes.js";


dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/reminders", reminderRoutes);
// Routes
app.use("/api", prescriptionRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/inventory", inventoryRoutes);

// Root route
app.get("/", (req, res) => {
  res.send("Smart Pharmacy API Running 🚀");
});

// Protected profile route
app.get("/api/profile", authMiddleware, (req, res) => {
  res.json({
    message: "Protected route accessed",
    user: req.user
  });
});

// Role-based routes
app.get(
  "/api/admin",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  (req, res) => {
    res.json({ message: "Welcome Admin 👑" });
  }
);

app.get(
  "/api/pharmacy",
  authMiddleware,
  roleMiddleware(["PHARMACY"]),
  (req, res) => {
    res.json({ message: "Welcome Pharmacy 🏥" });
  }
);

app.listen(5000, () => {
  console.log("Server running on port 5000 🚀");
});