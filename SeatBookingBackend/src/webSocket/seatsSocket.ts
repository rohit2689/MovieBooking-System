import { WebSocketServer, WebSocket } from 'ws';
import jwt from 'jsonwebtoken';
import Seat from '../models/Seat.js';
import { IncomingMessage } from 'http';

function broadcast(wss: WebSocketServer, data: object) {
    wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(data));
        }
    });
}

function setupWebSocket(wss: WebSocketServer) {
    wss.on('connection', (socket, req: IncomingMessage) => {
        
        const url = new URL(req.url as string, `http://${req.headers.host}`);
        const token = url.searchParams.get('token');
        
        if (!token) {
            socket.close();
            return;
        }
        
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as { id: string };
            (socket as any).userId = decoded.id;
        } catch (err) {
            socket.close();
            return;
        }
        
        console.log('Naya authenticated client connect hua');
        
        socket.on('message', async (data) => {
            const message = JSON.parse(data.toString());
            
            if (message.type === 'SELECT_SEAT') {
                const seat = await Seat.findById(message.seatId);

                if (!seat) {
                    socket.send(JSON.stringify({ type: 'ERROR', message: 'Seat not Found' }));
                    return;
                }

                if (seat.status !== 'available') {
                    socket.send(JSON.stringify({ type: 'ERROR', message: 'Seat already taken' }));
                    return;
                }

                seat.status = 'locked';
                seat.lockedBy = (socket as any).userId;
                await seat.save();

                broadcast(wss, { type: 'SEAT_LOCKED', seatId: seat._id, lockedBy: seat.lockedBy });
            }
        });
        
        socket.on('close', () => {
            console.log('Client disconnect hua');
        });
    });
}

export default setupWebSocket;