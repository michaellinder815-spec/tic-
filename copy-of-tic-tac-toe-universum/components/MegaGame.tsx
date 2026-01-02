import React, { useState, useEffect, useCallback } from 'react';
import { Player, CellValue } from '../types';
import { Button } from './Button';

interface MegaGameProps {
  onBack: () => void;
}

// Helper to render flags
const RenderPlayerIcon = ({ player, className }: { player: Player | null, className?: string }) => {
    if (!player) return null;
    const defaultClass = "w-full h-full object-cover rounded-sm shadow-lg";
    const finalClass = className || defaultClass;

    if (player === 'X') {
        // Pride Flag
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
        // Germany Flag
        return (
            <svg viewBox="0 0 5 3" className={finalClass} preserveAspectRatio="none">
                <rect width="5" height="1" y="0" fill="#000000"/>
                <rect width="5" height="1" y="1" fill="#DD0000"/>
                <rect width="5" height="1" y="2" fill="#FFCC00"/>
            </svg>
        );
    }
};

// --- Logic Helpers ---

const analyzeBoard = (board: CellValue[]): { winner: Player | null, line: number[] | null } => {
    const lines = [
        [0,1,2], [3,4,5], [6,7,8], // Rows
        [0,3,6], [1,4,7], [2,5,8], // Cols
        [0,4,8], [2,4,6]           // Diagonals
    ];

    for (const line of lines) {
        const [a, b, c] = line;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return { winner: board[a] as Player, line };
        }
    }
    return { winner: null, line: null };
};

const isBoardFull = (board: CellValue[]) => board.every(c => c !== null);

export const MegaGame: React.FC<MegaGameProps> = ({ onBack }) => {
  const [boards, setBoards] = useState<CellValue[][]>(Array(9).fill(null).map(() => Array(9).fill(null)));
  const [macroBoard, setMacroBoard] = useState<CellValue[]>(Array(9).fill(null));
  const [winningLines, setWinningLines] = useState<Record<string, number[]>>({});
  const [activeBoardIndex, setActiveBoardIndex] = useState<number | null>(null);
  const [currentPlayer, setCurrentPlayer] = useState<Player>('X');
  const [winner, setWinner] = useState<Player | 'DRAW' | null>(null);
  const [playVsAi, setPlayVsAi] = useState(false);
  const [isAiThinking, setIsAiThinking] = useState(false);

  // --- Game Logic ---

  const isBoardActive = useCallback((boardIdx: number) => {
      if (winner) return false;
      if (macroBoard[boardIdx] !== null || isBoardFull(boards[boardIdx])) return false;
      if (activeBoardIndex === null || activeBoardIndex === -1) return true;
      return activeBoardIndex === boardIdx;
  }, [winner, macroBoard, boards, activeBoardIndex]);

  const handleMove = useCallback((boardIdx: number, cellIdx: number, playerOverride?: Player) => {
    if (winner) return;
    const player = playerOverride || currentPlayer;
    
    if (!playerOverride && playVsAi && currentPlayer === 'O') return;
    if (!isBoardActive(boardIdx)) return;
    if (boards[boardIdx][cellIdx] !== null) return;

    const newBoards = [...boards];
    const newSubBoard = [...newBoards[boardIdx]];
    newSubBoard[cellIdx] = player;
    newBoards[boardIdx] = newSubBoard;
    setBoards(newBoards);

    let newMacroBoard = [...macroBoard];
    let newWinningLines = { ...winningLines };
    
    if (macroBoard[boardIdx] === null) {
        const { winner: subWinner, line: subLine } = analyzeBoard(newSubBoard);
        if (subWinner) {
            newMacroBoard[boardIdx] = subWinner;
            newWinningLines[boardIdx.toString()] = subLine!;
        }
    }
    setMacroBoard(newMacroBoard);
    setWinningLines(newWinningLines);

    const { winner: gameWinner, line: gameLine } = analyzeBoard(newMacroBoard);
    if (gameWinner) {
        setWinner(gameWinner);
        if (gameLine) setWinningLines(prev => ({ ...prev, 'macro': gameLine }));
        setActiveBoardIndex(null); // Spiel vorbei
        setCurrentPlayer(player === 'X' ? 'O' : 'X');
        return; 
    } else {
        const isMacroFull = newMacroBoard.every((val, idx) => val !== null || isBoardFull(newBoards[idx]));
        if (isMacroFull) {
            setWinner('DRAW');
            setActiveBoardIndex(null);
            return;
        }
    }

    const targetBoardIdx = cellIdx;
    if (newMacroBoard[targetBoardIdx] !== null || isBoardFull(newBoards[targetBoardIdx])) {
        setActiveBoardIndex(-1); // Free Move
    } else {
        setActiveBoardIndex(targetBoardIdx);
    }

    setCurrentPlayer(player === 'X' ? 'O' : 'X');

  }, [boards, macroBoard, winningLines, winner, currentPlayer, playVsAi, isBoardActive]);

  useEffect(() => {
    if (playVsAi && currentPlayer === 'O' && !winner) {
        setIsAiThinking(true);
        const timer = setTimeout(() => {
            const validMoves: {b: number, c: number}[] = [];
            for (let b = 0; b < 9; b++) {
                if (isBoardActive(b)) {
                    for (let c = 0; c < 9; c++) {
                        if (boards[b][c] === null) {
                            validMoves.push({b, c});
                        }
                    }
                }
            }

            if (validMoves.length > 0) {
                const centerMoves = validMoves.filter(m => m.c === 4);
                const move = centerMoves.length > 0 && Math.random() > 0.3 
                    ? centerMoves[Math.floor(Math.random() * centerMoves.length)]
                    : validMoves[Math.floor(Math.random() * validMoves.length)];
                
                handleMove(move.b, move.c, 'O');
            }
            setIsAiThinking(false);
        }, 600);
        return () => clearTimeout(timer);
    }
  }, [currentPlayer, playVsAi, winner, isBoardActive, boards, handleMove]);

  const resetGame = () => {
    setBoards(Array(9).fill(null).map(() => Array(9).fill(null)));
    setMacroBoard(Array(9).fill(null));
    setWinningLines({});
    setActiveBoardIndex(null);
    setCurrentPlayer('X');
    setWinner(null);
  };

  const toggleAi = () => {
    resetGame();
    setPlayVsAi(!playVsAi);
  };

  return (
    <div className="flex flex-col items-center min-h-screen p-2 animate-fade-in w-full max-w-2xl mx-auto pb-10">
      
      {/* --- UI Header --- */}
      <div className="w-full flex justify-between items-center my-4 px-4">
        <button onClick={onBack} className="text-white/60 hover:text-white flex items-center gap-2 font-bold uppercase text-sm tracking-wide transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          Menü
        </button>
        
        <div className="flex gap-2">
            <button 
                onClick={toggleAi}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${playVsAi ? 'bg-fuchsia-600 text-white border-fuchsia-400 shadow-[0_0_15px_rgba(232,121,249,0.4)]' : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10'}`}
            >
                {playVsAi ? '🤖 CPU' : '👤 PvP'}
            </button>
        </div>
      </div>

      {/* --- Game Status --- */}
      <div className="mb-6 text-center h-12 flex flex-col justify-center">
        {winner ? (
            <div className="text-3xl font-black animate-bounce uppercase tracking-wider drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">
                 <span className={winner === 'X' ? 'text-cyan-400' : winner === 'O' ? 'text-fuchsia-400' : 'text-slate-300'}>
                    {winner === 'DRAW' ? 'Unentschieden' : (
                        <div className="flex items-center gap-3 justify-center">
                             <RenderPlayerIcon player={winner} className="w-12 h-8 rounded shadow-xl inline-block" />
                             <span>Gewinnt!</span>
                        </div>
                    )}
                 </span>
            </div>
        ) : (
            <div className="text-xl font-black flex items-center gap-3 justify-center">