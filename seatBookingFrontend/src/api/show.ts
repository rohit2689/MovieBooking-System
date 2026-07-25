import type { Seat } from '../types';

const BASE_URL = 'http://localhost:3000';

export async function getSeats(showId: string): Promise<Seat[]> {
    const res = await fetch(`${BASE_URL}/shows/${showId}/seats`);
    return res.json();
}

export async function createShow(movieName: string, time: string, totalSeats: number) {
    const res = await fetch(`${BASE_URL}/shows`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ movieName, time, totalSeats })
    });
    return res.json();
}