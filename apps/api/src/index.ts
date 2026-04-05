import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/error-handler.js";
import authRoutes from "./routes/auth.routes.js";
import taskRoutes from "./routes/task.routes.js";
import habitualRoutes from "./routes/habitual.routes.js";
import calendarRoutes from "./routes/calendar.routes.js";
import { setupDailyRolloverJob } from "./jobs/daily-rollover.js";

const app = express();

// Middleware
app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));
app.use(helmet());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/habituals", habitualRoutes);
app.use("/api/calendar", calendarRoutes);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Error handler
app.use(errorHandler);

// Start cron jobs
setupDailyRolloverJob();

// Start server
app.listen(env.PORT, () => {
  console.log(`[api] Server running on http://localhost:${env.PORT}`);
});

export default app;
