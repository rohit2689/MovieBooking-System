import express from 'express';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import showRoutes from './routes/showRoutes.js';
import setupWebSocket from './webSocket/seatsSocket.js';

dotenv.config();

const app = express();
app.use(express.json());
const httpServer = createServer(app);
const wss = new WebSocketServer({ server: httpServer });

mongoose.connect(process.env.MONGO_URI as string)
    .then(() => console.log('MongoDB connected!'))
    .catch((err) => console.log('Connection error:', err));

app.use('/', showRoutes);
setupWebSocket(wss);

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
    console.log(`Server chal raha hai: http://localhost:${PORT}`);
});