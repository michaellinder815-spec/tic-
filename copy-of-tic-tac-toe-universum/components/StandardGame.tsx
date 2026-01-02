import React, { useState, useEffect, useCallback } from 'react';
import { GameMode, Player, CellValue, Opponent, Difficulty, PlayerNames, PlayerFlags, Move } from '../types';
import { Button } from './Button';
import { getAiMove } from '../services/geminiService';

interface StandardGameProps {
  mode: GameMode;
  opponent: Opponent;
  difficulty: Difficulty;
  onBack: () => void;
  onGameEnd: (winner: Player | 'DRAW') => void;
  playerNames: PlayerNames;
  playerFlags: PlayerFlags;
}

// Helper to render flags
const RenderPlayerIcon = ({ player, className, flags }: { player: Player | null, className?: string, flags: PlayerFlags }) => {
    if (!player) return null;
    const defaultClass = "w-full h-full object-cover rounded-sm shadow-lg";
    const finalClass = className || defaultClass;
    
    const flagCode = player === 'X' ? flags.x : flags.o;

    if (flagCode === 'pride') {
        // Pride Flag SVG
        return (
             <svg viewBox="0 0 60 40" className={finalClass} preserveAspectRatio="none">
                <rect y="0" width="60" height="6.66" fill="#FF0018"/>
                <rect y="6.66" width="60" height="6.66" fill="#FFA52C"/>
                <rect y="13.32" width="60" height="6.66" fill="#FFFF41"/>
                <rect y="20" width="60" height="6.66" fill="#008018"/>
                <rect y="26.66" width="60" height="6.66" fill="#0000F9"/>
                <rect y="33.32" width="60" height="6.66" fill="#86007D"/>
            </svg>
        );
    } else {
        // Country Flag from CDN
        return (
            <img 
                src={`https://flagcdn.com/w160/${flagCode}.png`}
                srcSet={`https://flagcdn.com/w320/${flagCode}.png 2x`}
                alt={flagCode}
                className={finalClass}
            />
        );
    }
};

export const StandardGame: React.FC<StandardGameProps> = ({ mode, opponent, difficulty, onBack, onGameEnd, playerNames, playerFlags }) => {
  const getSize = () => {
    switch (mode) {
      case GameMode.CLASSIC_3X3: return 3;
      case GameMode.INFINITE_3X3: return 3; // Infinite mode is also 3x3
      case GameMode.CLASSIC_4X4: return 4;
      case GameMode.CLASSIC_5X5: return 5;
      default: return 3;
    }
  };
  
  const size = getSize();
  const totalCells = size * size;
  const isInfinite = mode === GameMode.INFINITE_3X3;
  
  const [board, setBoard] = useState<CellValue[]>(Array(totalCells).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState<Player>('X');
  const [winner, setWinner] = useState<Player | 'DRAW' | null>(null);
  const [winningLine, setWinningLine] = useState<number[] | null>(null);
  const [isAiThinking, setIsAiThinking] = useState(false);
  
  // Track move history for infinite mode
  const [moveHistory, setMoveHistory] = useState<Move[]>([]);
  
  const playVsAi = opponent === Opponent.AI;

  const getPaddingClass = () => {
      if (size === 5) return "p-2";
      if (size === 4) return "p-3";
      return "p-4";
  };

  const checkWinner = useCallback((currentBoard: CellValue[]) => {
    const lines: number[][] = [];
    
    // Rows
    for (let i = 0; i < size; i++) {
      const row = [];
      for (let j = 0; j < size; j++) row.push(i * size + j);
      lines.push(row);
    }
    
    // Cols
    for (let i = 0; i < size; i++) {
      const col = [];
      for (let j = 0; j < size; j++) col.push(i + j * size);
      lines.push(col);
    }
    
    // Diagonals
    const diag1 = [], diag2 = [];
    for (let i = 0; i < size; i++) {
      diag1.push(i * size + i);
      diag2.push(i * size + (size - 1 - i));
    }
    lines.push(diag1);
    lines.push(diag2);

    for (const line of lines) {
      const first = currentBoard[line[0]];
      if (!first) continue;
      
      if (line.every(idx => currentBoard[idx] === first)) {
        setWinner(first);
        setWinningLine(line);
        return;
      }
    }

    if (!isInfinite && !currentBoard.includes(null)) {
      setWinner('DRAW');
    }
  }, [size, isInfinite]);

  // Handle Game End Stats Update
  useEffect(() => {
    if (winner) {
      onGameEnd(winner);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [winner]); 

  // AI Turn
  useEffect(() => {
    if (playVsAi && currentPlayer === 'O' && !winner) {
      const makeAiMove = async () => {
        setIsAiThinking(true);
        // Pass history to AI for infinite mode calculations
        const moveIndex = await getAiMove(board, mode, 'O', difficulty, moveHistory);
        
        if (moveIndex !== -1) {
            handleMove(moveIndex, 'O');
        }
        setIsAiThinking(false);
      };
      makeAiMove();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPlayer, playVsAi, winner, difficulty]); 

  const handleMove = (index: number, playerOverride?: Player) => {
    if (board[index] || winner || isAiThinking) return;
    if (playVsAi && currentPlayer === 'O' && !playerOverride) return;

    const player = playerOverride || currentPlayer;
    let newBoard = [...board];
    let newHistory = [...moveHistory];

    // INFINITE MODE LOGIC
    if (isInfinite) {
        const playerMoves = newHistory.filter(m => m.player === player);
        if (playerMoves.length >= 3) {
            // Remove oldest move
            const oldestMove = playerMoves[0];
            newBoard[oldestMove.index] = null;
            // Remove from history
            const historyIdx = newHistory.indexOf(oldestMove);
            if (historyIdx > -1) {
                newHistory.splice(historyIdx, 1);
            }
        }
    }

    newBoard[index] = player;
    newHistory.push({ index, player });
    
    setBoard(newBoard);
    setMoveHistory(newHistory);
    
    checkWinner(newBoard);
    
    if (!winner) {
      setCurrentPlayer(player === 'X' ? 'O' : 'X');
    }
  };

  const resetGame = () => {
    setBoard(Array(totalCells).fill(null));
    setMoveHistory([]);
    setCurrentPlayer('X');
    setWinner(null);
    setWinningLine(null);
  };

  const isOldestMove = (idx: number, cellValue: CellValue) => {
      if (!isInfinite || !cellValue || winner) return false;
      const playerMoves = moveHistory.filter(m => m.player === cellValue);
      if (playerMoves.length === 3 && playerMoves[0].index === idx) {
          return true;
      }
      return false;
  };

  const getPlayerName = (p: Player) => {
      return p === 'X' ? playerNames.x : playerNames.o;
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 animate-fade-in max-w-lg mx-auto w-full">
      
      {/* Header */}
      <div className="w-full flex justify-between items-center mb-8">
        <button onClick={onBack} className="text-white/60 hover:text-white flex items-center gap-2 transition-colors font-bold uppercase tracking-wider text-sm">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          Menü
        </button>
        <div className="flex flex-col items-end gap-1">
            <div className={`px-4 py-2 rounded-xl text-xs font-bold border ${playVsAi ? 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/30' : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30'}`}>
                {playVsAi ? `🤖 AI (${difficulty})` : '👥 PvP'}
            </div>
            {isInfinite && <div className="text-[10px] text-rose-400 font-bold uppercase tracking-widest">Unendlich Modus</div>}
        </div>
      </div>

      {/* Status */}
      <div className="text-center mb-8 h-8">
        {winner ? (
            <div className="text-2xl sm:text-3xl font-black animate-bounce text-white uppercase tracking-wider drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
                {winner === 'DRAW' ? 'Unentschieden!' : (
                    <div className="flex items-center gap-3 justify-center">
                        <RenderPlayerIcon player={winner} flags={playerFlags} className="w-8 h-6 rounded-sm shadow-lg inline-block" />
                        <span className={winner === 'X' ? 'text-cyan-400' : 'text-fuchsia-400'}>{getPlayerName(winner)} gewinnt!</span>
                    </div>
                )}
            </div>
        ) : (
            <div className="text-xl flex items-center justify-center gap-3 text-white/80 font-medium">
                {isAiThinking ? (
                    <span className="animate-pulse text-fuchsia-400 font-bold">AI denkt nach...</span>
                ) : (
                    <>
                        <RenderPlayerIcon player={currentPlayer} flags={playerFlags} className="w-8 h-6 rounded-sm shadow-lg transform rotate-[-5deg]" />
                        <span className={`font-black text-2xl ${currentPlayer === 'X' ? 'text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]' : 'text-fuchsia-400 drop-shadow-[0_0_8px_rgba(232,121,249,0.8)]'}`}>{getPlayerName(currentPlayer)}</span>
                        <span className="text-sm uppercase font-bold tracking-widest opacity-60">ist am Zug</span>
                    </>
                )}
            </div>
        )}
      </div>

      {/* Board */}
      <div 
        className="grid gap-2 sm:gap-3 p-4 rounded-3xl bg-black/20 backdrop-blur-xl border border-white/10 shadow-2xl relative"
        style={{ 
            gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
            width: '100%',
            aspectRatio: '1/1'
        }}
      >
        {board.map((cell, idx) => {
            const isFading = isInfinite && isOldestMove(idx, cell);
            return (
              <div key={idx} className="relative aspect-square w-full h-full"> 
                <button
                  onClick={() => handleMove(idx)}
                  disabled={!!cell || !!winner || (playVsAi && currentPlayer === 'O')}
                  className={`
                      absolute inset-0 w-full h-full rounded-xl flex items-center justify-center 
                      transition-all duration-200 overflow-hidden
                      ${getPaddingClass()}
                      ${cell === null ? 'bg-white/5 hover:bg-white/10' : 'bg-white/10'}
                      ${winningLine?.includes(idx) ? 'ring-2 ring-white shadow-[0_0_20px_rgba(255,255,255,0.5)] z-10' : ''}
                      ${isFading ? 'opacity-40 grayscale-[0.5]' : ''}
                  `}
                >
                  {cell && (
                      <div className="w-full h-full animate-scale-in drop-shadow-[0_4px_6px_rgba(0,0,0,0.5)]">
                          <RenderPlayerIcon player={cell} flags={playerFlags} />
                      </div>
                  )}
                </button>
              </div>
            );
        })}
        
        {winner && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-md rounded-3xl flex items-center justify-center z-20">
               <Button onClick={resetGame}>NOCHMAL</Button>
            </div>
        )}
      </div>

      {isInfinite && !winner && (
          <div className="mt-6 text-center text-xs text-white/40 uppercase tracking-widest font-semibold">
              Max. 3 Steine • Der 4. Stein löscht den 1.
          </div>
      )}

      <style>{`
        @keyframes scale-in {
            0% { transform: scale(0); opacity: 0; }
            100% { transform: scale(1); opacity: 1; }
        }
        .animate-scale-in {
            animation: scale-in 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
      `}</style>
    </div>
  );
};