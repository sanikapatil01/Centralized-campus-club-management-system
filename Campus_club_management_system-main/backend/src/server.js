import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import mongoose from "mongoose";

import routes from "./routes/index.js";
import {
  notFoundHandler,
  errorHandler,
} from "./utils/errorHandlers.js";

dotenv.config();

const app = express();

/* ---------------- ENV ---------------- */

const PORT = process.env.PORT || 5000;
const MONGO_URI =
  process.env.MONGO_URI ||
  "mongodb://127.0.0.1:27017/campus_club_mgmt";

const CLIENT_URL =
  process.env.CLIENT_URL ||
  "http://localhost:5173";

/* ---------------- MIDDLEWARE ---------------- */

app.use(helmet());

app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());
app.use(morgan("dev"));
// Add this after app initialization but before routes
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION:', err);
  // Don't exit immediately, but log
});
process.on('unhandledRejection', (reason, promise) => {
  console.error('UNHANDLED REJECTION:', reason);
});
/* ---------------- HEALTH CHECK ---------------- */
app.get("/debug/routes", (req, res) => {
  const routes = [];
  function extractRoutes(stack, basePath = "") {
    stack.forEach(layer => {
      if (layer.route) {
        routes.push(`${Object.keys(layer.route.methods)} ${basePath}${layer.route.path}`);
      } else if (layer.name === "router" && layer.handle.stack) {
        extractRoutes(layer.handle.stack, basePath + (layer.regexp.source.replace(/\\/g, "").replace(/\^/g, "").replace(/\?/g, "").replace(/\/i/g, "")));
      }
    });
  }
  extractRoutes(app._router.stack);
  res.json(routes);
});
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server running successfully",
    timestamp: new Date().toISOString(),
  });
});

/* ---------------- ROUTES ---------------- */

app.use("/api", routes);

/* ---------------- ERROR HANDLERS ---------------- */

app.use(notFoundHandler);
app.use(errorHandler);

/* ---------------- DB + SERVER START ---------------- */

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("MongoDB connected successfully");

    const server = app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });

    server.on("error", (err) => {
      if (err.code === "EADDRINUSE") {
        console.error(
          `\n❌ Port ${PORT} is already in use.\n` +
          `   Please stop the other process first:\n` +
          `   Run: netstat -ano | findstr :${PORT}\n` +
          `   Then: taskkill /PID <pid> /F\n`
        );
      } else {
        console.error("Server error:", err.message);
      }
      process.exit(1);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();