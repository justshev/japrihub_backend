import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import router from "./routes";
import { errorHandler } from "./middleware/errorHandler";

const app = express();

// CORS
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }),
);

// Body parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  message: {
    success: false,
    error: {
      code: "TOO_MANY_REQUESTS",
      message: "Terlalu banyak percobaan. Coba lagi nanti.",
    },
  },
});
app.use("/api/v1/auth", authLimiter);

// Routes
app.use("/api/v1", router);

// Health check (root)
app.get("/", (_req, res) => {
  res.json({ message: "JapriHub API is running", version: "1.0.0" });
});

// Global error handler (must be last)
app.use(errorHandler);

export default app;
