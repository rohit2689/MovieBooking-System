import type { Seat } from '../types';

interface SeatMapProps {
    seats: Seat[];
    onSeatClick: (seat: Seat) => void;
}

function SeatMap({ seats, onSeatClick }: SeatMapProps) {
    return (
        <div className="seat-grid">
            {seats.map((seat) => (
                <div
                    key={seat._id}
                    className={`seat seat-${seat.status}`}
                    onClick={() => onSeatClick(seat)}
                >
                    {seat.seatNumber}
                </div>
            ))}
        </div>
    );
}

export default SeatMap;