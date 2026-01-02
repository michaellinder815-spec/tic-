import React, { useState } from 'react';
import { GameMode, Opponent, Difficulty, GameConfig, GameStats, PlayerNames, PlayerFlags } from '../types';
import { DrawingCanvas } from './DrawingCanvas';

interface MenuProps {
  onSelectMode: (config: GameConfig) => void;
  stats: GameStats;
  onResetStats: () => void;
  playerNames: PlayerNames;
  onUpdateNames: (names: PlayerNames) => void;
  playerFlags: PlayerFlags;
  onUpdateFlags: (flags: PlayerFlags) => void;
  currentSettings: { difficulty: Difficulty, opponent: Opponent };
  onUpdateSettings: (settings: { difficulty: Difficulty, opponent: Opponent }) => void;
}

const ALL_FLAGS = [
  'pride', 'ad', 'ae', 'af', 'ag', 'ai', 'al', 'am', 'ao', 'ar', 'as', 'at', 'au', 'aw', 'ax', 'az', 
  'ba', 'bb', 'bd', 'be', 'bf', 'bg', 'bh', 'bi', 'bj', 'bl', 'bm', 'bn', 'bo', 'bq', 'br', 'bs', 
  'bt', 'bv', 'bw', 'by', 'bz', 'ca', 'cc', 'cd', 'cf', 'cg', 'ch', 'ci', 'ck', 'cl', 'cm', 'cn', 
  'co', 'cr', 'cu', 'cv', 'cw', 'cx', 'cy', 'cz', 'de', 'dj', 'dk', 'dm', 'do', 'dz', 'ec', 'ee', 
  'eg', 'eh', 'er', 'es', 'et', 'fi', 'fj', 'fk', 'fm', 'fo', 'fr', 'ga', 'gb', 'gd', 'ge', 'gf', 
  'gg', 'gh', 'gi', 'gl', 'gm', 'gn', 'gp', 'gq', 'gr', 'gs', 'gt', 'gu', 'gw', 'gy', 'hk', 'hm', 
  'hn', 'hr', 'ht', 'hu', 'id', 'ie', 'il', 'im', 'in', 'io', 'iq', 'ir', 'is', 'it', 'je', 'jm', 
  'jo', 'jp', 'ke', 'kg', 'kh', 'ki', 'km', 'kn', 'kp', 'kr', 'kw', 'ky', 'kz', 'la', 'lb', 'lc', 
  'li', 'lk', 'lr', 'ls', 'lt', 'lu', 'lv', 'ly', 'ma', 'mc', 'md', 'me', 'mf', 'mg', 'mh', 'mk', 
  'ml', 'mm', 'mn', 'mo', 'mp', 'mq', 'mr', 'ms', 'mt', 'mu', 'mv', 'mw', 'mx', 'my', 'mz', 'na', 
  'nc', 'ne', 'nf', 'ng', 'ni', 'nl', 'no', 'np', 'nr', 'nu', 'nz', 'om', 'pa', 'pe', 'pf', 'pg', 
  'ph', 'pk', 'pl', 'pm', 'pn', 'pr', 'ps', 'pt', 'pw', 'py', 'qa', 're', 'ro', 'rs', 'ru', 'rw', 
  'sa', 'sb', 'sc', 'sd', 'se', 'sg', 'sh', 'si', 'sj', 'sk', 'sl', 'sm', 'sn', 'so', 'sr', 'ss', 
  'st', 'sv', 'sx', 'sy', 'sz', 'tc', 'td', 'tf', 'tg', 'th', 'tj', 'tk', 'tl', 'tm', 'tn', 'to', 
  'tr', 'tt', 'tv', 'tw', 'tz', 'ua', 'ug', 'um', 'us', 'uy', 'uz', 'va', 'vc', 've', 'vg', 'vi', 
  'vn', 'vu', 'wf', 'ws', 'ye', 'yt', 'za', 'zm', 'zw'
];

export const Menu: React.FC<MenuProps> = ({ 
    onSelectMode, 
    stats, 
    onResetStats, 
    playerNames, 
    onUpdateNames, 
    playerFlags, 
    onUpdateFlags,
    currentSettings,
    onUpdateSettings
}) => {
  const [showFlagPicker, setShowFlagPicker] = useState<'x' | 'o' | null>(null);
  const [flagSearch, setFlagSearch] = useState('');

  const handleModeSelect = (mode: GameMode) => {
    onSelectMode({
      mode,
      opponent: currentSettings.opponent,
      difficulty: currentSettings.difficulty
    });
  };

  const handleNameChange = (player: 'x' | 'o', newName: string) => {
    onUpdateNames({
        ...playerNames,
        [player]: newName
    });
  };

  const selectFlag = (code: string) => {
      if (showFlagPicker) {
          const currentPlayer = showFlagPicker;
          const otherPlayer = currentPlayer === 'x' ? 'o' : 'x';

          if (playerFlags[otherPlayer] === code) {
              onUpdateFlags({
                  ...playerFlags,
                  [currentPlayer]: code,
                  [otherPlayer]: playerFlags[currentPlayer]
              });
          } else {
              onUpdateFlags({
                  ...playerFlags,
                  [currentPlayer]: code
              });
          }
          setShowFlagPicker(null);
          setFlagSearch('');
      }
  };

  const modes = [
    {
      id: GameMode.CLASSIC_3X3,
      label: "3 x 3",
      subLabel: "Klassisch",
      bgClass: "bg-gradient-to-br from-orange-500/20 to-amber-500/20 border-orange-500/30 hover:border-orange-400",
      textClass: "text-orange-400"
    },
    {
      id: GameMode.CLASSIC_4X4,
      label: "4 x 4",
      subLabel: "Erweitert",
      bgClass: "bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-cyan-500/30 hover:border-cyan-400",
      textClass: "text-cyan-400"
    },
    {
      id: GameMode.CLASSIC_5X5,
      label: "5 x 5",
      subLabel: "Experte",
      bgClass: "bg-gradient-to-br from-emerald-500/20 to-green-500/20 border-emerald-500/30 hover:border-emerald-400",
      textClass: "text-emerald-400"
    },
    {
      id: GameMode.INFINITE_3X3,
      label: "∞ 3 x 3",
      subLabel: "Unendlich (Max 3)",
      bgClass: "bg-gradient-to-br from-red-500/20 to-rose-500/20 border-rose-500/30 hover:border-rose-400",
      textClass: "text-rose-400"
    }
  ];

  const renderFlagPreview = (code: string, className = "") => {
    if (code === 'pride') {
        return (
             <svg viewBox="0 0 60 40" className={className} preserveAspectRatio="none">
                <rect y="0" width="60" height="6.66" fill="#FF0018"/>
                <rect y="6.66" width="60" height="6.66" fill="#FFA52C"/>
                <rect y="13.32" width="60" height="6.66" fill="#FFFF41"/>
                <rect y="20" width="60" height="6.66" fill="#008018"/>
                <rect y="26.66" width="60" height="6.66" fill="#0000F9"/>
                <rect y="33.32" width="60" height="6.66" fill="#86007D"/>
            </svg>
        );
    }
    return (
        <img 
            src={`https://flagcdn.com/w80/${code}.png`} 
            alt={code} 
            className={className} 
            loading="lazy"
        />
    );
  };

  const filteredFlags = ALL_FLAGS.filter(f => f.toLowerCase().includes(flagSearch.toLowerCase()));

  return (
    <div className="flex flex-col items-center min-h-screen p-6 w-full max-w-7xl mx-auto animate-fade-in pb-20 relative">
      
      {/* Flag Picker Modal */}
      {showFlagPicker && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in" onClick={() => setShowFlagPicker(null)}>
              <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
                  <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5">
                      <h3 className="text-xl font-bold text-white">Wähle eine Flagge</h3>
                      <button onClick={() => setShowFlagPicker(null)} className="text-white/50 hover:text-white p-2">✕</button>
                  </div>
                  <div className="p-4">
                      <input 
                        type="text" 
                        placeholder="Suchen (Ländercode)..." 
                        value={flagSearch}
                        onChange={(e) => setFlagSearch(e.target.value)}
                        className="w-full bg-black/40 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-400 transition-colors"
                        autoFocus
                      />
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
                      {filteredFlags.map(flag => (
                          <button 
                            key={flag} 
                            onClick={() => selectFlag(flag)}
                            className="aspect-video w-full rounded-md overflow-hidden hover:ring-2 ring-cyan-400 transition-all hover:scale-110 relative group bg-white/5"
                            title={flag}
                          >
                             {renderFlagPreview(flag, "w-full h-full object-cover")}
                             <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-xs font-bold uppercase transition-opacity">
                                 {flag}
                             </div>
                          </button>
                      ))}
                  </div>
              </div>
          </div>
      )}

      {/* Animated Title Section */}
      <div className="flex items-center justify-center gap-4 md:gap-12 mb-24 mt-8 relative z-10 w-full">
        {/* Left Flag (Player X) */}
        {renderFlagPreview(playerFlags.x, "w-12 h-8 sm:w-20 sm:h-14 md:w-24 md:h-16 shadow-[0_0_15px_rgba(255,255,255,0.2)] transform -rotate-12 hover:scale-110 hover:-rotate-6 transition-all duration-300 rounded-sm object-cover")}

        <div className="relative inline-block px-8 py-6 sm:px-14 sm:py-8">
            <svg className="absolute inset-0 w-full h-full overflow-visible pointer-events-none">
                <defs>
                    <linearGradient id="neonGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#22d3ee" />
                        <stop offset="100%" stopColor="#e879f9" />
                    </linearGradient>
                    <filter id="glow">
                        <feGaussianBlur stdDeviation="3.5" result="coloredBlur"/>
                        <feMerge>
                            <feMergeNode in="coloredBlur"/>
                            <feMergeNode in="SourceGraphic"/>
                        </feMerge>
                    </filter>
                </defs>
                <rect 
                    x="3" y="3" 
                    width="calc(100% - 6px)" 
                    height="calc(100% - 6px)" 
                    rx="24" ry="24"
                    fill="none" 
                    stroke="url(#neonGradient)" 
                    strokeWidth="4"
                    strokeDasharray="50 30" 
                    strokeLinecap="round"
                    className="animate-border-march"
                    filter="url(#glow)"
                />
            </svg>
            <h1 className="text-4xl sm:text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 drop-shadow-2xl tracking-tighter">
                TIC TAC TOE
            </h1>
        </div>

        {/* Right Flag (Player O) */}
        {renderFlagPreview(playerFlags.o, "w-12 h-8 sm:w-20 sm:h-14 md:w-24 md:h-16 shadow-[0_0_15px_rgba(255,255,255,0.2)] transform rotate-12 hover:scale-110 hover:rotate-6 transition-all duration-300 rounded-sm object-cover")}
      </div>

      {/* Main Grid Layout: Left (Settings/Stats) - Right (Game Modes) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 w-full">
        
        {/* Left Column: Stats & Settings */}
        <div className="lg:col-span-5 flex flex-col gap-6">
            
            {/* Stats Board with Inputs and Flag Picker */}
            <div 
              className="w-full bg-black/20 backdrop-blur-md rounded-xl border border-white/10 px-4 py-4 relative group hover:bg-black/30 transition-all animate-floating"
              style={{ animationDelay: '0s' }}
            >
                <div className="flex justify-between items-center text-center gap-4">
                    {/* Player X Input */}
                    <div className="flex-1 flex flex-col items-center group/input relative">
                        <div className="relative w-full mb-2 flex items-center justify-center gap-3">
                             <button 
                                onClick={() => setShowFlagPicker('x')}
                                className="w-10 h-7 rounded overflow-hidden shadow-lg border border-white/20 relative group hover:scale-105 transition-all ring-1 ring-white/10 hover:ring-cyan-400"
                                title="Flagge ändern"
                            >
                                {renderFlagPreview(playerFlags.x, "w-full h-full object-cover group-hover:blur-[1px] transition-all")}
                                {/* Edit Overlay */}
                                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <svg className="w-4 h-4 text-white drop-shadow-md" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                    </svg>
                                </div>
                            </button>
                            <input 
                                type="text" 
                                value={playerNames.x} 
                                onChange={(e) => handleNameChange('x', e.target.value)}
                                className="text-[10px] sm:text-xs font-bold text-white/60 uppercase tracking-wider bg-white/5 border-b border-dashed border-white/20 rounded-t-md hover:bg-white/10 hover:text-white hover:border-cyan-400/50 focus:border-cyan-400 focus:bg-black/40 focus:text-cyan-200 outline-none text-center w-full transition-all py-1 px-2"
                            />
                        </div>
                        <div className="text-3xl font-black text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]">{stats.xWins}</div>
                    </div>

                    <div className="px-4 border-l border-r border-white/5">
                        <div className="text-[9px] font-bold text-white/20 uppercase tracking-wider mb-0.5">Draws</div>
                        <div className="text-xl font-bold text-white/40">{stats.draws}</div>
                    </div>

                    {/* Player O Input */}
                    <div className="flex-1 flex flex-col items-center group/input relative">
                        <div className="relative w-full mb-2 flex items-center justify-center gap-3 flex-row-reverse">
                            <button 
                                onClick={() => setShowFlagPicker('o')}
                                className="w-10 h-7 rounded overflow-hidden shadow-lg border border-white/20 relative group hover:scale-105 transition-all ring-1 ring-white/10 hover:ring-fuchsia-400"
                                title="Flagge ändern"
                            >
                                {renderFlagPreview(playerFlags.o, "w-full h-full object-cover group-hover:blur-[1px] transition-all")}
                                {/* Edit Overlay */}
                                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <svg className="w-4 h-4 text-white drop-shadow-md" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                    </svg>
                                </div>
                            </button>
                            <input 
                                type="text" 
                                value={playerNames.o} 
                                onChange={(e) => handleNameChange('o', e.target.value)}
                                className="text-[10px] sm:text-xs font-bold text-white/60 uppercase tracking-wider bg-white/5 border-b border-dashed border-white/20 rounded-t-md hover:bg-white/10 hover:text-white hover:border-fuchsia-400/50 focus:border-fuchsia-400 focus:bg-black/40 focus:text-fuchsia-200 outline-none text-center w-full transition-all py-1 px-2"
                            />
                        </div>
                        <div className="text-3xl font-black text-fuchsia-400 drop-shadow-[0_0_8px_rgba(232,121,249,0.5)]">{stats.oWins}</div>
                    </div>
                </div>
            </div>

            {/* Settings */}
            <div className="flex flex-col gap-4 animate-floating" style={{ animationDelay: '1.5s' }}>
                <div className="bg-white/5 backdrop-blur-md p-1.5 rounded-2xl border border-white/10 flex">
                    <button 
                        onClick={() => onUpdateSettings({ ...currentSettings, opponent: Opponent.HUMAN })}
                        className={`flex-1 py-4 rounded-xl font-bold transition-all duration-300 flex items-center justify-center gap-2 ${currentSettings.opponent === Opponent.HUMAN ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/20' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
                    >
                        👥 2 Spieler
                    </button>
                    <button 
                        onClick={() => onUpdateSettings({ ...currentSettings, opponent: Opponent.AI })}
                        className={`flex-1 py-4 rounded-xl font-bold transition-all duration-300 flex items-center justify-center gap-2 ${currentSettings.opponent === Opponent.AI ? 'bg-fuchsia-500 text-black shadow-lg shadow-fuchsia-500/20' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
                    >
                        🤖 Gegen KI
                    </button>
                </div>

                <div className={`transition-all duration-500 overflow-hidden ${currentSettings.opponent === Opponent.AI ? 'max-h-80 opacity-100' : 'max-h-0 opacity-0'}`}>
                    <div className="grid grid-cols-2 gap-4">
                        {[
                        { id: Difficulty.EASY, label: 'Leicht', color: 'bg-emerald-500', border: 'border-emerald-500', shadow: 'shadow-emerald-500/20' },
                        { id: Difficulty.MEDIUM, label: 'Mittel', color: 'bg-amber-500', border: 'border-amber-500', shadow: 'shadow-amber-500/20' },
                        { id: Difficulty.HARD, label: 'Schwer', color: 'bg-rose-500', border: 'border-rose-500', shadow: 'shadow-rose-500/20' },
                        { id: Difficulty.IMPOSSIBLE, label: 'Unmöglich', color: 'bg-violet-600', border: 'border-violet-600', shadow: 'shadow-violet-600/40' }
                        ].map((level) => (
                        <button
                            key={level.id}
                            onClick={() => onUpdateSettings({ ...currentSettings, difficulty: level.id })}
                            className={`
                                py-4 px-3 rounded-2xl border-2 font-black text-sm sm:text-base transition-all duration-200 uppercase tracking-wide flex items-center justify-center shadow-lg
                                ${currentSettings.difficulty === level.id 
                                ? `${level.color} text-white ${level.border} ${level.shadow} scale-[1.02] ring-2 ring-white/20` 
                                : 'bg-white/5 border-white/5 text-white/40 hover:text-white hover:bg-white/10 hover:border-white/20'}
                            `}
                        >
                            {level.label}
                        </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>

        {/* Right Column: Game Modes Grid */}
        <div className="lg:col-span-7">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
                {modes.map((mode, index) => (
                <div 
                    key={mode.id} 
                    className="h-full animate-floating" 
                    style={{ animationDelay: `${index * 0.3}s` }}
                >
                    <button
                        onClick={() => handleModeSelect(mode.id)}
                        className={`
                            group w-full h-full relative overflow-hidden rounded-3xl transition-all duration-300 border-2
                            flex flex-col items-center justify-center backdrop-blur-md min-h-[140px] shadow-2xl
                            hover:scale-105
                            ${mode.bgClass}
                        `}
                    >
                        <span className={`
                            relative z-10 text-4xl font-black tracking-wider transition-all duration-300
                            ${mode.textClass} drop-shadow-[0_0_10px_rgba(0,0,0,0.5)] group-hover:scale-110
                        `}>
                        {mode.label}
                        </span>
                        <span className="text-white/50 text-xs font-bold uppercase tracking-widest mt-2 group-hover:text-white/80 transition-colors">
                        {mode.subLabel}
                        </span>
                    </button>
                </div>
                ))}
            </div>
        </div>

      </div>

      {/* Drawing Canvas Section - Full Width Bottom */}
      <div className="w-full mt-12 animate-slide-up">
        <div className="flex items-center gap-4 mb-4">
           <div className="h-px bg-white/20 flex-1"></div>
           <span className="text-white/50 text-xs font-bold uppercase tracking-widest">Kreativ Ecke</span>
           <div className="h-px bg-white/20 flex-1"></div>
        </div>
        <DrawingCanvas />
      </div>
      
      <div className="mt-12 text-white/40 text-xs uppercase tracking-widest font-semibold">
        Powered by Gemini AI
      </div>

      <style>{`
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-up {
          animation: slide-up 0.5s ease-out forwards;
        }
        @keyframes border-march {
          from { stroke-dashoffset: 0; }
          to { stroke-dashoffset: -160; }
        }
        .animate-border-march {
          animation: border-march 3s linear infinite;
        }
        @keyframes floating {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        .animate-floating {
          animation: floating 4s ease-in-out infinite;
        }
        @keyframes fade-in {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        .animate-fade-in {
            animation: fade-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};