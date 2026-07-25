import { useState, useEffect, useRef } from 'react';
import type { Seat } from './types';
import { getSeats } from './api/show';
import Login from './components/Login';
import SeatMap from './components/SeatMap';
import './App.css';

function App() {
    const [token, setToken] = useState<string | null>(null);
    const [seats, setSeats] = useState<Seat[]>([]);
    const [socket, setSocket] = useState<WebSocket | null>(null);
    const userIdRef = useRef(`user-${Math.random().toString(36).substring(7)}`);
    
    const SHOW_ID = "PASTE_A_REAL_SHOW_ID_YAHAN";

    useEffect(() => {
        if (!token) return;

        // Pehle existing seats fetch karo REST API se
        getSeats(SHOW_ID).then((data) => {
            setSeats(data);
        });

        // WebSocket connect karo, token query param mein bhejke
        const ws = new WebSocket(`ws://localhost:3000?token=${token}`);

        ws.onmessage = (event) => {
            const message = JSON.parse(event.data);

            if (message.type === 'SEAT_LOCKED') {
                setSeats((prevSeats) =>
                    prevSeats.map((seat) =>
                        seat._id === message.seatId
                            ? { ...seat, status: 'locked', lockedBy: message.lockedBy }
                            : seat
                    )
                );
            }

            if (message.type === 'SEAT_BOOKED') {
                setSeats((prevSeats) =>
                    prevSeats.map((seat) =>
                        seat._id === message.seatId
                            ? { ...seat, status: 'booked' }
                            : seat
                    )
                );
            }

            if (message.type === 'SEAT_RELEASED') {
                setSeats((prevSeats) =>
                    prevSeats.map((seat) =>
                        seat._id === message.seatId
                            ? { ...seat, status: 'available', lockedBy: null }
                            : seat
                    )
                );
            }
        };

        setSocket(ws);

        return () => {
            ws.close();
        };
    }, [token]);

    function handleSeatClick(seat: Seat) {
        if (!socket) return;

        if (seat.status === 'available') {
            socket.send(JSON.stringify({
                type: 'SELECT_SEAT',
                seatId: seat._id,
                userId: userIdRef.current
            }));
        } else if (seat.status === 'locked' && seat.lockedBy === userIdRef.current) {
            socket.send(JSON.stringify({
                type: 'CONFIRM_BOOKING',
                seatId: seat._id,
                userId: userIdRef.current
            }));
        }
    }

    if (!token) {
        return <Login onLoginSuccess={setToken} />;
    }

    return (
        <div className="app-container">
            <h1>Movie Seat Booking</h1>
            <SeatMap seats={seats} onSeatClick={handleSeatClick} />
        </div>
    );
}

export default App;