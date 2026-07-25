import express from "express";
import { createServer } from "http";
import { WebSocketServer } from "ws";
import mongoose from "mongoose";
import dotenv from "dotenv";
import showRoutes from "./routes/showRoutes.js";
import setupWebSocket from "./webSocket/seatsSocket.js";

dotenv.config();

const app = express();
app.use(express.json());

const httpServer = createServer(app);
const wss = new WebSocketServer({ server: httpServer });

// Health Check Route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Backend is running 🚀"
    });
});

// MongoDB Connection
mongoose
    .connect(process.env.MONGO_URI as string)
    .then(() => console.log("MongoDB Connected"))
    .catch((err) => console.log("MongoDB Error:", err.message));

// Your Routes
app.use("/api", showRoutes);

// WebSocket
setupWebSocket(wss);

const PORT = process.env.PORT || 3000;

httpServer.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});