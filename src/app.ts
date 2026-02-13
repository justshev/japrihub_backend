import express from "express";
import cors from "cors";
import router from "./routes";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api", router);

// Health check
app.get("/", (_req, res) => {
  res.json({ message: "JapriHub API is running" });
});

export default app;
