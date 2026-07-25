import { useState, useEffect, useRef } from 'react';
import type { Seat, Show } from './types';
import { getSeats } from './api/show';
import Login from './components/Login';
import Signup from './components/Signup';
import ShowList from './components/ShowList';
import SeatMap from './components/SeatMap';
import './App.css';

type View = 'shows' | 'seats';

function App() {
    const [token, setToken] = useState<string | null>(null);
    const [authView, setAuthView] = useState<'login' | 'signup'>('login');
    const [view, setView] = useState<View>('shows');
    const [selectedShow, setSelectedShow] = useState<Show | null>(null);
    const [seats, setSeats] = useState<Seat[]>([]);
    const [socket, setSocket] = useState<WebSocket | null>(null);
    const userIdRef = useRef(`user-${Math.random().toString(36).substring(7)}`);

    // Socket ek baar connect hoga jab token milega, poori session ke liye
    useEffect(() => {
        if (!token) return;

        const ws = new WebSocket(`ws://localhost:3000?token=${token}`);

        ws.onmessage = (event) => {
            const message = JSON.parse(event.data);

            if (['SEAT_LOCKED', 'SEAT_BOOKED', 'SEAT_RELEASED'].includes(message.type)) {
                setSeats((prevSeats) =>
                    prevSeats.map((seat) => {
                        if (seat._id !== message.seatId) return seat;
                        if (message.type === 'SEAT_LOCKED') {
                            return { ...seat, status: 'locked' as const, lockedBy: message.lockedBy };
                        }
                        if (message.type === 'SEAT_BOOKED') {
                            return { ...seat, status: 'booked' as const };
                        }
                        return { ...seat, status: 'available' as const, lockedBy: null };
                    })
                );
            }
        };

        setSocket(ws);
        return () => ws.close();
    }, [token]);

    function handleSelectShow(show: Show) {
        setSelectedShow(show);
        getSeats(show._id).then(setSeats);
        setView('seats');
    }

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

    // ---- Not logged in: show Login or Signup ----
    if (!token) {
        if (authView === 'signup') {
            return (
                <Signup
                    onSignupSuccess={() => setAuthView('login')}
                    onSwitchToLogin={() => setAuthView('login')}
                />
            );
        }
        return (
            <Login
                onLoginSuccess={setToken}
                onSwitchToSignup={() => setAuthView('signup')}
            />
        );
    }

    // ---- Logged in: show list of shows ----
    if (view === 'shows') {
        return <ShowList onSelectShow={handleSelectShow} />;
    }

    // ---- Logged in: show seat map for selected show ----
    return (
        <div className="app-container">
            <button className="back-button" onClick={() => setView('shows')}>
                ← Back to Shows
            </button>
            <h1>{selectedShow?.movieName}</h1>
            <p className="show-time">{selectedShow?.time}</p>

            <div className="legend">
                <span><span className="dot dot-available"></span> Available</span>
                <span><span className="dot dot-locked"></span> Locked</span>
                <span><span className="dot dot-booked"></span> Booked</span>
            </div>

            <SeatMap seats={seats} onSeatClick={handleSeatClick} />
        </div>
    );
}

export default App;