import React, { useState, useEffect } from 'react';
import SetupStage from './components/SetupStage';
import DrawStage from './components/DrawStage';
import TacticStage from './components/TacticStage';
import './index.css';

// Using a custom hook for localStorage
function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  const setValue = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  };

  return [storedValue, setValue];
}

function App() {
  const [stage, setStage] = useLocalStorage('futbol_stage', 'SETUP'); // SETUP, DRAW, TACTIC
  const [players, setPlayers] = useLocalStorage('futbol_players', Array(10).fill(''));
  const [teams, setTeams] = useLocalStorage('futbol_teams', { red: [], blue: [] });

  const handleSetupComplete = (validPlayers) => {
    setPlayers(validPlayers);
    setStage('DRAW');
  };

  const handleDrawComplete = (newTeams) => {
    setTeams(newTeams);
    setStage('TACTIC');
  };

  const handleReset = () => {
    if (confirm('Tüm ilerleme sıfırlanacak, emin misiniz?')) {
      setStage('SETUP');
      setPlayers(Array(10).fill(''));
      setTeams({ red: [], blue: [] });
    }
  };

  return (
    <div className="app-container">
      {stage === 'SETUP' && (
        <SetupStage players={players} onComplete={handleSetupComplete} />
      )}
      {stage === 'DRAW' && (
        <DrawStage players={players} onComplete={handleDrawComplete} />
      )}
      {stage === 'TACTIC' && (
        <TacticStage teams={teams} onReset={handleReset} />
      )}
    </div>
  );
}

export default App;
