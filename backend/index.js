import express from "express";
import cors from "cors";
import aiRoutes from "./routes/ai.routes.js";
import jobsRoutes from "./routes/jobs.routes.js";

const app = express();

app.use(cors({ origin: true, credentials: true })); // More explicit CORS
app.use(express.json());

app.use("/ai", aiRoutes);
app.use("/jobs", jobsRoutes);

const PORT = 5001;
const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use. Please close the other process.`);
  } else {
    console.error("Server Error:", err);
  }
});

process.on("exit", (code) => {
  console.log(`Process exited with code: ${code}`);
});

process.on("SIGINT", () => {
  console.log("SIGINT received. Closing server...");
  server.close(() => {
    console.log("Server closed.");
    process.exit(0);
  });
});

// Handle unhandled rejections
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err);
});