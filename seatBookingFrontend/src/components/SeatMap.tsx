import type { Seat } from '../types';

interface SeatMapProps {
    seats: Seat[];
    onSeatClick: (seat: Seat) => void;
    currentUserId: string;
}

function SeatMap({ seats, onSeatClick, currentUserId }: SeatMapProps) {
    const SEATS_PER_ROW = 10;
    const rows: Seat[][] = [];

    for (let i = 0; i < seats.length; i += SEATS_PER_ROW) {
        rows.push(seats.slice(i, i + SEATS_PER_ROW));
    }

    function getRowLabel(index: number): string {
        return String.fromCharCode(65 + index); // 0 -> A, 1 -> B, ...
    }

    function getSeatClass(seat: Seat): string {
        if (seat.status === 'booked') return 'seat seat-booked';
        if (seat.status === 'locked') {
            return seat.lockedBy === currentUserId ? 'seat seat-locked-mine' : 'seat seat-locked-other';
        }
        return 'seat seat-available';
    }

    return (
        <div className="theater-container">
            <div className="screen">SCREEN</div>

            <div className="rows-container">
                {rows.map((row, rowIndex) => (
                    <div key={rowIndex} className="seat-row">
                        <span className="row-label">{getRowLabel(rowIndex)}</span>
                        {row.map((seat) => (
                            <div
                                key={seat._id}
                                className={getSeatClass(seat)}
                                onClick={() => seat.status !== 'booked' && onSeatClick(seat)}
                                title={`Seat ${seat.seatNumber} - ${seat.status}`}
                            >
                                {seat.seatNumber}
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}

export default SeatMap;