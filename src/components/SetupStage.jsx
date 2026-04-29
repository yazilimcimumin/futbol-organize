import React, { useState } from 'react';
import { Users, Zap, ArrowRight } from 'lucide-react';

const DUMMY_NAMES = [
    'Ahmet', 'Mehmet', 'Ali', 'Veli', 'Can',
    'Emre', 'Burak', 'Hakan', 'Oğuz', 'Sinan'
];

export default function SetupStage({ players: initialPlayers, onComplete }) {
    const [players, setPlayers] = useState(initialPlayers);

    const handleInputChange = (index, value) => {
        const newPlayers = [...players];
        newPlayers[index] = value;
        setPlayers(newPlayers);
    };

    const handleQuickAdd = () => {
        setPlayers(DUMMY_NAMES);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (players.some(p => p.trim() === '')) {
            alert('Lütfen tüm oyuncu isimlerini girin.');
            return;
        }
        onComplete(players);
    };

    return (
        <div className="stage-container animate-fade-in">
            <div className="glass-panel setup-panel">
                <div className="title-header">
                    <div className="setup-icon">
                        <Users size={32} />
                    </div>
                    <h1>Maç Kadrosu</h1>
                    <p>5v5 mücadele için 10 oyuncu girin.</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-grid">
                        {players.map((player, index) => (
                            <div key={index} className="input-group">
                                <label className="input-label">
                                    Oyuncu {index + 1}
                                </label>
                                <input
                                    type="text"
                                    value={player}
                                    onChange={(e) => handleInputChange(index, e.target.value)}
                                    className="styled-input"
                                    placeholder="İsim giriniz..."
                                    required
                                />
                            </div>
                        ))}
                    </div>

                    <div className="button-group">
                        <button
                            type="button"
                            onClick={handleQuickAdd}
                            className="btn outline"
                        >
                            <Zap size={20} color="#facc15" />
                            Hızlı Ekle
                        </button>
                        <button
                            type="submit"
                            className="btn primary"
                        >
                            Kura Çekimine Geç
                            <ArrowRight size={20} />
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
