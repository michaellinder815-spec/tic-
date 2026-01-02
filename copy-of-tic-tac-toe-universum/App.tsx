import React, { useState, useEffect } from 'react';
import { Menu } from './components/Menu';
import { StandardGame } from './components/StandardGame';
import { GameConfig, GameStats, Player, GameMode, PlayerNames, PlayerFlags, Difficulty, Opponent } from './types';

function App() {
  const [config, setConfig] = useState<GameConfig | null>(null);
  
  // Initialize stats
  const [stats, setStats] = useState<GameStats>(() => {
    const saved = localStorage.getItem('tictactoe-stats');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return { xWins: 0, oWins: 0, draws: 0 };
      }
    }
    return { xWins: 0, oWins: 0, draws: 0 };
  });

  // Initialize names
  const [playerNames, setPlayerNames] = useState<PlayerNames>(() => {
    const saved = localStorage.getItem('tictactoe-names');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return { x: 'Spieler 1', o: 'Spieler 2' };
      }
    }
    return { x: 'Spieler 1', o: 'Spieler 2' };
  });

  // Initialize flags
  const [playerFlags, setPlayerFlags] = useState<PlayerFlags>(() => {
    const saved = localStorage.getItem('tictactoe-flags');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return { x: 'pride', o: 'de' };
      }
    }
    return { x: 'pride', o: 'de' };
  });

  // Initialize persistent settings (Difficulty & Opponent)
  const [savedSettings, setSavedSettings] = useState<{difficulty: Difficulty, opponent: Opponent}>(() => {
    const saved = localStorage.getItem('tictactoe-settings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return { difficulty: Difficulty.MEDIUM, opponent: Opponent.AI };
      }
    }
    return { difficulty: Difficulty.MEDIUM, opponent: Opponent.AI };
  });

  // Save stats
  useEffect(() => {
    localStorage.setItem('tictactoe-stats', JSON.stringify(stats));
  }, [stats]);

  // Save names
  useEffect(() => {
    localStorage.setItem('tictactoe-names', JSON.stringify(playerNames));
  }, [playerNames]);

  // Save flags
  useEffect(() => {
    localStorage.setItem('tictactoe-flags', JSON.stringify(playerFlags));
  }, [playerFlags]);

  // Save settings
  useEffect(() => {
    localStorage.setItem('tictactoe-settings', JSON.stringify(savedSettings));
  }, [savedSettings]);

  const handleGameEnd = (winner: Player | 'DRAW') => {
    setStats(prev => ({
      ...prev,
      xWins: winner === 'X' ? prev.xWins + 1 : prev.xWins,
      oWins: winner === 'O' ? prev.oWins + 1 : prev.oWins,
      draws: winner === 'DRAW' ? prev.draws + 1 : prev.draws
    }));
  };

  const handleResetStats = () => {
    if (window.confirm("Möchtest du die Statistik wirklich zurücksetzen?")) {
      setStats({ xWins: 0, oWins: 0, draws: 0 });
    }
  };

  const handleUpdateSettings = (newSettings: {difficulty: Difficulty, opponent: Opponent}) => {
      setSavedSettings(newSettings);
  };

  const renderScreen = () => {
    if (!config) {
      return (
        <Menu 
          onSelectMode={setConfig} 
          stats={stats}
          onResetStats={handleResetStats}
          playerNames={playerNames}
          onUpdateNames={setPlayerNames}
          playerFlags={playerFlags}
          onUpdateFlags={setPlayerFlags}
          currentSettings={savedSettings}
          onUpdateSettings={handleUpdateSettings}
        />
      );
    }

    return (
      <StandardGame 
        mode={config.mode} 
        opponent={config.opponent}
        difficulty={config.difficulty}
        onBack={() => setConfig(null)} 
        onGameEnd={handleGameEnd}
        playerNames={playerNames}
        playerFlags={playerFlags}
      />
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-900 to-fuchsia-950 text-white selection:bg-cyan-500/30 font-sans">
      <div className="fixed inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 pointer-events-none"></div>
      <div className="relative z-10 min-h-screen flex flex-col">
        {renderScreen()}
      </div>
    </div>
  );
}

export default App;