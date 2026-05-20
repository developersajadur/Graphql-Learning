import express from "express";
import cors from "cors";

import { globalErrorHandler } from "./middlewares/globalErrorHandler";

const app: express.Application = express();

// Trust proxy
app.set("trust proxy", 1);

// Middlewares
app.use(cors());

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

// Health check route
app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running successfully",
  });
});

// Global Error Handler
app.use(globalErrorHandler);

export default app;