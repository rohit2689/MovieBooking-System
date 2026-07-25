export interface Seat {
    _id: string;
    showId: string;
    seatNumber: number;
    status: 'available' | 'locked' | 'booked';
    lockedBy: string | null;
}

export interface Show {
    _id: string;
    movieName: string;
    time: string;
    totalSeats: number;
}

