import React, { useState, useEffect } from 'react';
import { Shuffle, ArrowRight } from 'lucide-react';

function shuffleArray(array) {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
}

export default function DrawStage({ players, onComplete }) {
    const [shuffledPlayers, setShuffledPlayers] = useState([]);
    const [isDrawing, setIsDrawing] = useState(false);
    const [drawComplete, setDrawComplete] = useState(false);

    useEffect(() => {
        const initial = players.map((name, i) => ({
            id: i,
            name,
            team: 'unassigned'
        }));
        setShuffledPlayers(initial);
    }, [players]);

    const handleDraw = () => {
        setIsDrawing(true);
        const indices = players.map((_, i) => i);
        const shuffledIndices = shuffleArray(indices);

        shuffledIndices.forEach((playerIndex, i) => {
            setTimeout(() => {
                setShuffledPlayers(prev => {
                    const next = [...prev];
                    next[playerIndex] = {
                        ...next[playerIndex],
                        team: i < 5 ? 'red' : 'blue'
                    };
                    return next;
                });

                if (i === 9) {
                    setTimeout(() => { setDrawComplete(true); }, 1000);
                }
            }, i * 300);
        });
    };

    const handleNext = () => {
        const redTeam = shuffledPlayers.filter(p => p.team === 'red').map(p => p.name);
        const blueTeam = shuffledPlayers.filter(p => p.team === 'blue').map(p => p.name);
        onComplete({ red: redTeam, blue: blueTeam });
    };

    return (
        <div className="stage-container animate-fade-in">
            <div className="title-header">
                <h1>Adil Kura Çekimi</h1>
                <p>Fisher-Yates algoritması kullanılarak oyuncular rastgele iki takıma ayrılacaktır.</p>
            </div>

            <div className="glass-panel draw-panel">
                <div className="draw-column">
                    <h2 className="column-title red">Ev Sahibi</h2>
                    <div className="drop-zone red"></div>
                </div>

                <div className="draw-center">
                    {!isDrawing && !drawComplete && (
                        <button onClick={handleDraw} className="btn draw-start">
                            <Shuffle size={24} color="white" />
                            <span style={{ color: 'white' }}>Kurayı Başlat</span>
                        </button>
                    )}

                    {drawComplete && (
                        <button onClick={handleNext} className="btn primary animate-fade-in">
                            <span>Taktik Tahtasına Geç</span>
                            <ArrowRight size={24} />
                        </button>
                    )}
                </div>

                <div className="draw-column">
                    <h2 className="column-title blue">Deplasman</h2>
                    <div className="drop-zone blue"></div>
                </div>
            </div>

            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
                {shuffledPlayers.map((player, index) => {
                    let left = '50%';
                    let top = '50%';
                    let transform = `translate(-50%, -50%) rotate(${Math.random() * 20 - 10}deg)`;
                    let className = "draw-card " + player.team;

                    if (!isDrawing) {
                        top = `calc(50% + ${(Math.random() * 100 - 50)}px)`;
                        left = `calc(50% + ${(Math.random() * 100 - 50)}px)`;
                    } else {
                        transform = `translate(-50%, -50%) rotate(0deg)`;
                        if (player.team === 'red') {
                            left = 'calc(50% - 300px)';
                            const redIndex = shuffledPlayers.filter(p => p.team === 'red').findIndex(p => p.id === player.id);
                            top = `calc(35% + ${redIndex * 60}px)`;
                        } else if (player.team === 'blue') {
                            left = 'calc(50% + 300px)';
                            const blueIndex = shuffledPlayers.filter(p => p.team === 'blue').findIndex(p => p.id === player.id);
                            top = `calc(35% + ${blueIndex * 60}px)`;
                        } else {
                            top = `calc(50% + ${(Math.random() * 100 - 50)}px)`;
                            left = `calc(50% + ${(Math.random() * 100 - 50)}px)`;
                        }
                    }

                    return (
                        <div
                            key={player.id}
                            className={className}
                            style={{
                                left, top, transform,
                                zIndex: player.team === 'unassigned' ? index + 20 : 30
                            }}
                        >
                            {player.name}
                        </div>
                    )
                })}
            </div>
        </div>
    );
}
