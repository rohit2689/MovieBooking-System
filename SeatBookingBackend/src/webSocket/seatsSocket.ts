import { WebSocketServer, WebSocket } from 'ws';
import jwt from 'jsonwebtoken';
import Seat from '../models/Seat.js';
import { IncomingMessage } from 'http';

// Sends the given data (as JSON) to every currently connected client
// whose socket is open. Used to notify all clients about seat updates.
function broadcast(wss: WebSocketServer, data: object) {
    wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(data));
        }
    });
}

// Sets up the WebSocket server: handles new connections, authentication,
// and incoming messages (like seat selection requests).
function setupWebSocket(wss: WebSocketServer) {
    // Triggered whenever a new client connects to the WebSocket server
    wss.on('connection', (socket, req: IncomingMessage) => {
        
        // Parse the request URL to extract query parameters (e.g. token)
        const url = new URL(req.url as string, `http://${req.headers.host}`);
        const token = url.searchParams.get('token');
        
        // If no token is provided, reject the connection immediately
        if (!token) {
            socket.close();
            return;
        }
        
        try {
            // Verify the JWT token using the secret key from environment variables
            const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as { id: string };
            // Attach the authenticated user's ID to the socket instance
            // so it can be used later (e.g. when locking a seat)
            (socket as any).userId = decoded.id;
        } catch (err) {
            // If token verification fails (invalid/expired token), close the connection
            socket.close();
            return;
        }
        
        // Log that a new authenticated client has connected
        console.log('Naya authenticated client connect hua');
        
        // Handle incoming messages from this specific client
        socket.on('message', async (data) => {
            // Parse the incoming message (expected to be JSON)
            const message = JSON.parse(data.toString());
            
            // Handle "SELECT_SEAT" type messages, i.e. when a user tries to select/lock a seat
            if (message.type === 'SELECT_SEAT') {
                // Fetch the seat document from the database using the given seat ID
                const seat = await Seat.findById(message.seatId);

                // If the seat doesn't exist, notify the client with an error
                if (!seat) {
                    socket.send(JSON.stringify({ type: 'ERROR', message: 'Seat not Found' }));
                    return;
                }

                // If the seat is not available (already locked/booked), notify the client
                if (seat.status !== 'available') {
                    socket.send(JSON.stringify({ type: 'ERROR', message: 'Seat already taken' }));
                    return;
                }

                // Mark the seat as locked and associate it with the requesting user
                seat.status = 'locked';
                seat.lockedBy = (socket as any).userId;
                await seat.save();

                // Notify all connected clients that this seat has been locked
                broadcast(wss, { type: 'SEAT_LOCKED', seatId: seat._id, lockedBy: seat.lockedBy });
            }
        });
        
        // Triggered when the client disconnects
        socket.on('close', () => {
            console.log('Client disconnect hua');
        });
    });
}

export default setupWebSocket;