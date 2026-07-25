import { useState, useEffect } from 'react';
import type { Show } from '../types';
import { getShows } from '../api/show';

interface ShowListProps {
    onSelectShow: (show: Show) => void;
}

function ShowList({ onSelectShow }: ShowListProps) {
    const [shows, setShows] = useState<Show[]>([]);

    useEffect(() => {
        getShows().then(setShows);
    }, []);

    return (
        <div className="show-list">
            <h1>Now Showing</h1>
            <div className="show-grid">
                {shows.map((show) => (
                    <div key={show._id} className="show-card" onClick={() => onSelectShow(show)}>
                        <div className="show-poster">🎬</div>
                        <h3>{show.movieName}</h3>
                        <p>{show.time}</p>
                        <span className="seat-count">{show.totalSeats} seats</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default ShowList;