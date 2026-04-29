import React, { useState, useRef, useEffect } from 'react';
import html2canvas from 'html2canvas';
import { Download, RefreshCcw, LayoutDashboard, Camera } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

const FORMATIONS = {
    red: {
        '2-2': [
            { top: 50, left: 10, position: 'GK' },
            { top: 25, left: 30, position: 'DEF' },
            { top: 75, left: 30, position: 'DEF' },
            { top: 30, left: 45, position: 'ATK' },
            { top: 70, left: 45, position: 'ATK' }
        ],
        '3-1': [
            { top: 50, left: 10, position: 'GK' },
            { top: 20, left: 25, position: 'DEF' },
            { top: 50, left: 25, position: 'DEF' },
            { top: 80, left: 25, position: 'DEF' },
            { top: 50, left: 45, position: 'ATK' }
        ],
        '1-2-1': [
            { top: 50, left: 10, position: 'GK' },
            { top: 50, left: 25, position: 'DEF' },
            { top: 25, left: 35, position: 'MID' },
            { top: 75, left: 35, position: 'MID' },
            { top: 50, left: 45, position: 'ATK' }
        ]
    },
    blue: {
        '2-2': [
            { top: 50, left: 90, position: 'GK' },
            { top: 25, left: 70, position: 'DEF' },
            { top: 75, left: 70, position: 'DEF' },
            { top: 30, left: 55, position: 'ATK' },
            { top: 70, left: 55, position: 'ATK' }
        ],
        '3-1': [
            { top: 50, left: 90, position: 'GK' },
            { top: 20, left: 75, position: 'DEF' },
            { top: 50, left: 75, position: 'DEF' },
            { top: 80, left: 75, position: 'DEF' },
            { top: 50, left: 55, position: 'ATK' }
        ],
        '1-2-1': [
            { top: 50, left: 90, position: 'GK' },
            { top: 50, left: 75, position: 'DEF' },
            { top: 25, left: 65, position: 'MID' },
            { top: 75, left: 65, position: 'MID' },
            { top: 50, left: 55, position: 'ATK' }
        ]
    }
};

const ROLE_DEFAULTS = {
    red: {
        GK: { top: 50, left: 8 },
        DEF: { top: 25, left: 25 },
        MID: { top: 50, left: 35 },
        ATK: { top: 70, left: 45 }
    },
    blue: {
        GK: { top: 50, left: 92 },
        DEF: { top: 25, left: 75 },
        MID: { top: 50, left: 65 },
        ATK: { top: 70, left: 55 }
    }
};

export default function TacticStage({ teams, onReset }) {
    const [players, setPlayers] = useState([]);
    const [redFormation, setRedFormation] = useState('2-2');
    const [blueFormation, setBlueFormation] = useState('2-2');

    const pitchRef = useRef(null);
    const isDragging = useRef(false);
    const currentDragged = useRef(null);

    useEffect(() => {
        let initial = [];
        teams.red.forEach((name, i) => {
            initial.push({ id: uuidv4(), name, team: 'red', ...FORMATIONS.red['2-2'][i] });
        });
        teams.blue.forEach((name, i) => {
            initial.push({ id: uuidv4(), name, team: 'blue', ...FORMATIONS.blue['2-2'][i] });
        });
        setPlayers(initial);
    }, [teams]);

    const handleFormationChange = (team, formation) => {
        if (team === 'red') setRedFormation(formation);
        else setBlueFormation(formation);

        setPlayers(prev => {
            const newPlayers = [...prev];
            const teamPlayers = newPlayers.filter(p => p.team === team);
            const formationCoords = FORMATIONS[team][formation];

            teamPlayers.forEach((p, i) => {
                p.top = formationCoords[i].top;
                p.left = formationCoords[i].left;
                p.position = formationCoords[i].position;
            });
            return newPlayers;
        });
    };

    const cycleRole = (id) => {
        const roles = ['GK', 'DEF', 'MID', 'ATK'];
        setPlayers(prev => prev.map(p => {
            if (p.id === id) {
                const nextRole = roles[(roles.indexOf(p.position) + 1) % roles.length];
                const newCoords = ROLE_DEFAULTS[p.team][nextRole];
                const jitterTop = newCoords.top + (Math.random() * 8 - 4);
                const jitterLeft = newCoords.left + (Math.random() * 8 - 4);
                return { ...p, position: nextRole, top: jitterTop, left: jitterLeft };
            }
            return p;
        }));
    };

    const handlePointerDown = (e, id) => {
        // Only capture primary mouse button or touch
        if (e.button && e.button !== 0) return;

        isDragging.current = true;
        currentDragged.current = id;

        let movePoint = e;
        if (e.touches && e.touches.length > 0) {
            movePoint = e.touches[0];
        }

        const startX = movePoint.clientX;
        const startY = movePoint.clientY;

        const targetPlayer = players.find(p => p.id === id);
        let topPercent = targetPlayer.top;
        let leftPercent = targetPlayer.left;

        const handlePointerMove = (evt) => {
            if (!isDragging.current) return;

            let moveEvt = evt;
            if (evt.touches && evt.touches.length > 0) {
                moveEvt = evt.touches[0];
            }

            const pitchRect = pitchRef.current.getBoundingClientRect();

            const deltaX = moveEvt.clientX - startX;
            const deltaY = moveEvt.clientY - startY;

            const newLeft = Math.max(0, Math.min(100, leftPercent + (deltaX / pitchRect.width) * 100));
            const newTop = Math.max(0, Math.min(100, topPercent + (deltaY / pitchRect.height) * 100));

            setPlayers(prev => prev.map(p => p.id === currentDragged.current ? { ...p, top: newTop, left: newLeft } : p));
        };

        const handlePointerUp = () => {
            isDragging.current = false;
            currentDragged.current = null;
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('pointerup', handlePointerUp);
            window.removeEventListener('pointercancel', handlePointerUp);

            window.removeEventListener('mousemove', handlePointerMove);
            window.removeEventListener('mouseup', handlePointerUp);
            window.removeEventListener('touchmove', handlePointerMove);
            window.removeEventListener('touchend', handlePointerUp);
        };

        // Add global listeners
        window.addEventListener('pointermove', handlePointerMove, { passive: false });
        window.addEventListener('pointerup', handlePointerUp);
        window.addEventListener('pointercancel', handlePointerUp);

        window.addEventListener('mousemove', handlePointerMove, { passive: false });
        window.addEventListener('mouseup', handlePointerUp);
        window.addEventListener('touchmove', handlePointerMove, { passive: false });
        window.addEventListener('touchend', handlePointerUp);
    };

    const handleCapture = async () => {
        if (pitchRef.current) {
            try {
                const canvas = await html2canvas(pitchRef.current, { backgroundColor: '#2d5a27', scale: 2 });
                const url = canvas.toDataURL('image/png', 1.0);
                const link = document.createElement('a');
                link.download = 'hali-saha-kadro.png';
                link.href = url;
                link.click();
            } catch (err) {
                console.error('Ekran görüntüsü alınamadı', err);
                alert('Görüntü oluşturulamadı. Lütfen tekrar deneyin.');
            }
        }
    };

    return (
        <div className="stage-container animate-fade-in" style={{ padding: '2rem 1rem' }}>
            <div className="tactic-header" style={{ maxWidth: '1600px' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Taktik Tahtası</h1>
                <div className="tactic-header-btns">
                    <button onClick={handleCapture} className="btn primary" style={{ background: '#3b82f6', boxShadow: 'none' }}>
                        <Camera size={18} />
                        <span className="hide-mobile">Kadro Resmini İndir</span>
                    </button>

                    <button onClick={onReset} className="btn outline">
                        <RefreshCcw size={18} />
                        <span className="hide-mobile">Başa Dön</span>
                    </button>
                </div>
            </div>

            <div className="tactic-grid">
                <div className="glass-panel sidebar">
                    <div style={{ textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem' }}>
                        <h2 style={{ color: 'var(--team-red)', marginBottom: '0.5rem' }}>Ev Sahibi Takım</h2>
                        <div style={{ fontSize: '0.875rem' }}>Diziliş Seçimi</div>
                        <div className="formation-btns">
                            {['2-2', '3-1', '1-2-1'].map(form => (
                                <button
                                    key={form}
                                    onClick={() => handleFormationChange('red', form)}
                                    className={`form-btn ${redFormation === form ? 'active red' : ''}`}
                                >
                                    {form}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.5rem', textAlign: 'center' }}>
                            Rolü değiştirmek için tıklayın
                        </div>
                        {players.filter(p => p.team === 'red').map(p => (
                            <div key={p.id} className="player-list-item red">
                                <span style={{ fontWeight: 600 }}>{p.name}</span>
                                <span
                                    className="pos-tag red"
                                    onClick={() => cycleRole(p.id)}
                                    title="Tıkla ve rolü değiştir"
                                >
                                    {p.position}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="pitch-container" ref={pitchRef}>
                    <div className="pitch-line pitch-center" />
                    <div className="pitch-line pitch-circle" />
                    <div className="pitch-line pitch-spot" />
                    <div className="pitch-line pitch-area-top" />
                    <div className="pitch-line pitch-area-bottom" />

                    {players.map(player => (
                        <div
                            key={player.id}
                            onPointerDown={(e) => handlePointerDown(e, player.id)}
                            className="player-marker"
                            style={{ left: `${player.left}%`, top: `${player.top}%` }}
                            title="Sürükle"
                        >
                            <div className={`player-bubble ${player.team}`}>
                                <span style={{ maxWidth: '100%', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'clip' }}>
                                    {player.name.substring(0, 4)}
                                </span>
                            </div>
                            <div className="player-tooltip">
                                <span style={{ color: player.team === 'red' ? '#fca5a5' : '#93c5fd', marginRight: '4px' }}>{player.position}</span>
                                {player.name}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="glass-panel sidebar">
                    <div style={{ textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem' }}>
                        <h2 style={{ color: 'var(--team-blue)', marginBottom: '0.5rem' }}>Deplasman Takımı</h2>
                        <div style={{ fontSize: '0.875rem' }}>Diziliş Seçimi</div>
                        <div className="formation-btns">
                            {['2-2', '3-1', '1-2-1'].map(form => (
                                <button
                                    key={form}
                                    onClick={() => handleFormationChange('blue', form)}
                                    className={`form-btn ${blueFormation === form ? 'active blue' : ''}`}
                                >
                                    {form}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.5rem', textAlign: 'center' }}>
                            Rolü değiştirmek için tıklayın
                        </div>
                        {players.filter(p => p.team === 'blue').map(p => (
                            <div key={p.id} className="player-list-item blue">
                                <span style={{ fontWeight: 600 }}>{p.name}</span>
                                <span
                                    className="pos-tag blue"
                                    onClick={() => cycleRole(p.id)}
                                    title="Tıkla ve rolü değiştir"
                                >
                                    {p.position}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <div style={{ marginTop: '1rem', color: '#9ca3af', fontSize: '0.875rem', width: '100%', textAlign: 'center' }}>
                İpucu: Oyuncuları sürükleyerek yerlerini değiştirebilir veya listeden rollerine tıklayarak otomatik konumlandırabilirsiniz.
            </div>
        </div>
    );
}
