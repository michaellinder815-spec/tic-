import { GoogleGenAI, Type } from "@google/genai";
import { CellValue, GameMode, Difficulty, Player, Move } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

interface MoveResponse {
  index: number;
}

// --- ADVANCED LOCAL AI (MINIMAX + ALPHA-BETA) ---

const getBoardSize = (mode: GameMode): number => {
    switch (mode) {
        case GameMode.CLASSIC_3X3: return 3;
        case GameMode.INFINITE_3X3: return 3;
        case GameMode.CLASSIC_4X4: return 4;
        case GameMode.CLASSIC_5X5: return 5;
        default: return 3;
    }
};

// Check for winner locally
const checkWinnerLocal = (board: CellValue[], size: number): Player | 'DRAW' | null => {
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
        const first = board[line[0]];
        if (first && line.every(idx => board[idx] === first)) {
            return first as Player;
        }
    }
    
    if (!board.includes(null)) return 'DRAW';
    return null;
};

// Heuristic evaluation for limited depth (4x4, 5x5)
const evaluateBoard = (board: CellValue[], size: number, player: Player): number => {
    let score = 0;
    const opponent = player === 'X' ? 'O' : 'X';

    // Helper to score a line
    const scoreLine = (indices: number[]) => {
        let playerCount = 0;
        let opponentCount = 0;

        for (const idx of indices) {
            if (board[idx] === player) playerCount++;
            else if (board[idx] === opponent) opponentCount++;
        }

        if (opponentCount === 0) {
            // Potential line for player
            if (playerCount === size - 1) score += 1000; // Almost win
            else if (playerCount > 0) score += Math.pow(10, playerCount);
        } else if (playerCount === 0) {
            // Potential line for opponent
            if (opponentCount === size - 1) score -= 5000; // Opponent almost wins (Block this!)
            else if (opponentCount > 0) score -= Math.pow(10, opponentCount);
        }
    };

    // Generate all lines
    // Rows
    for (let i = 0; i < size; i++) {
        const row = [];
        for (let j = 0; j < size; j++) row.push(i * size + j);
        scoreLine(row);
    }
    // Cols
    for (let i = 0; i < size; i++) {
        const col = [];
        for (let j = 0; j < size; j++) col.push(i + j * size);
        scoreLine(col);
    }
    // Diagonals
    const diag1 = [], diag2 = [];
    for (let i = 0; i < size; i++) {
        diag1.push(i * size + i);
        diag2.push(i * size + (size - 1 - i));
    }
    scoreLine(diag1);
    scoreLine(diag2);

    return score;
};

// --- CLASSIC MINIMAX ---
const minimaxAB = (
    board: CellValue[], 
    depth: number, 
    alpha: number, 
    beta: number, 
    isMaximizing: boolean, 
    size: number, 
    maxDepth: number,
    aiPlayer: Player
): number => {
    const winner = checkWinnerLocal(board, size);
    const opponent = aiPlayer === 'X' ? 'O' : 'X';

    if (winner === aiPlayer) return 100000 - depth;
    if (winner === opponent) return -100000 + depth;
    if (winner === 'DRAW') return 0;
    if (depth >= maxDepth) return evaluateBoard(board, size, aiPlayer);

    const moves = getSortedMoves(board, size);

    if (isMaximizing) {
        let maxEval = -Infinity;
        for (const i of moves) {
            board[i] = aiPlayer;
            const evalScore = minimaxAB(board, depth + 1, alpha, beta, false, size, maxDepth, aiPlayer);
            board[i] = null;
            maxEval = Math.max(maxEval, evalScore);
            alpha = Math.max(alpha, evalScore);
            if (beta <= alpha) break;
        }
        return maxEval;
    } else {
        let minEval = Infinity;
        for (const i of moves) {
            board[i] = opponent;
            const evalScore = minimaxAB(board, depth + 1, alpha, beta, true, size, maxDepth, aiPlayer);
            board[i] = null;
            minEval = Math.min(minEval, evalScore);
            beta = Math.min(beta, evalScore);
            if (beta <= alpha) break;
        }
        return minEval;
    }
};

// --- INFINITE MODE MINIMAX (FIFO LOGIC) ---
const minimaxInfinite = (
    board: CellValue[],
    history: Move[],
    depth: number,
    alpha: number,
    beta: number,
    isMaximizing: boolean,
    maxDepth: number,
    aiPlayer: Player,
    currentPlayer: Player
): number => {
    // 1. Check for Terminal State
    const winner = checkWinnerLocal(board, 3);
    const opponent = aiPlayer === 'X' ? 'O' : 'X';

    if (winner === aiPlayer) return 100000 - depth;
    if (winner === opponent) return -100000 + depth;
    if (depth >= maxDepth) return evaluateBoard(board, 3, aiPlayer);

    const availableMoves = [];
    for(let i=0; i<9; i++) if(board[i] === null) availableMoves.push(i);

    // Heuristic sorting for better pruning
    availableMoves.sort((a, b) => {
        if (a === 4) return -1; // Center is king
        if (b === 4) return 1;
        return 0;
    });

    if (isMaximizing) {
        let maxEval = -Infinity;
        for (const moveIndex of availableMoves) {
            // --- SIMULATE MOVE EXACTLY AS IN StandardGame.tsx ---
            const newBoard = [...board];
            const newHistory = [...history];

            // FIFO REMOVAL (Before placement check effectively in state transition)
            const playerMoves = newHistory.filter(m => m.player === currentPlayer);
            if (playerMoves.length >= 3) {
                const oldest = playerMoves[0];
                newBoard[oldest.index] = null; 
                const hIdx = newHistory.indexOf(oldest);
                if (hIdx > -1) newHistory.splice(hIdx, 1);
            }

            // PLACEMENT
            newBoard[moveIndex] = currentPlayer;
            newHistory.push({ index: moveIndex, player: currentPlayer });

            const evalScore = minimaxInfinite(newBoard, newHistory, depth + 1, alpha, beta, false, maxDepth, aiPlayer, opponent);
            
            maxEval = Math.max(maxEval, evalScore);
            alpha = Math.max(alpha, evalScore);
            if (beta <= alpha) break;
        }
        return maxEval;
    } else {
        let minEval = Infinity;
        for (const moveIndex of availableMoves) {
            // --- SIMULATE MOVE ---
            const newBoard = [...board];
            const newHistory = [...history];

            const playerMoves = newHistory.filter(m => m.player === currentPlayer);
            if (playerMoves.length >= 3) {
                const oldest = playerMoves[0];
                newBoard[oldest.index] = null;
                const hIdx = newHistory.indexOf(oldest);
                if (hIdx > -1) newHistory.splice(hIdx, 1);
            }

            newBoard[moveIndex] = currentPlayer;
            newHistory.push({ index: moveIndex, player: currentPlayer });

            const evalScore = minimaxInfinite(newBoard, newHistory, depth + 1, alpha, beta, true, maxDepth, aiPlayer, aiPlayer); 
            
            minEval = Math.min(minEval, evalScore);
            beta = Math.min(beta, evalScore);
            if (beta <= alpha) break;
        }
        return minEval;
    }
};


// Prioritize Center and Corners to prune tree faster
const getSortedMoves = (board: CellValue[], size: number): number[] => {
    const moves: number[] = [];
    for(let i=0; i<board.length; i++) {
        if(board[i] === null) moves.push(i);
    }
    
    const center = Math.floor((size * size) / 2);
    
    return moves.sort((a, b) => {
        // Center priority
        if (a === center) return -1;
        if (b === center) return 1;
        return 0;
    });
};

const getBestMoveLocal = (
    board: CellValue[], 
    size: number, 
    aiPlayer: Player, 
    difficulty: Difficulty,
    mode: GameMode,
    history?: Move[]
): number => {
    let bestScore = -Infinity;
    let bestMove = -1;
    const tempBoard = [...board];
    
    // Dynamic depth
    let maxDepth = 9; 
    if (size === 4) maxDepth = 4;
    if (size === 5) maxDepth = 3; 

    // Special Infinite Mode Handling
    if (mode === GameMode.INFINITE_3X3) {
        if (!history) return getRandomMove(board);
        
        // Depth 8 allows 4 full rounds (player + opponent) lookahead, seeing removals far in advance
        maxDepth = difficulty === Difficulty.IMPOSSIBLE ? 9 : 6;
        
        const moves = getSortedMoves(tempBoard, 3);
        
        for (const i of moves) {
            // Simulation setup must replicate turn logic exactly
            const simBoard = [...board];
            const simHistory = [...history];
            
            // FIFO logic happens BEFORE checking winning condition of new move in loop?
            // No, in standard game: 
            // 1. Remove oldest (if >3)
            // 2. Place new
            // 3. Check win
            // So we simulate that here for the root move too.
            
            const myMoves = simHistory.filter(m => m.player === aiPlayer);
            if (myMoves.length >= 3) {
                const old = myMoves[0];
                simBoard[old.index] = null;
                const hIdx = simHistory.indexOf(old);
                if (hIdx > -1) simHistory.splice(hIdx, 1);
            }

            simBoard[i] = aiPlayer;
            simHistory.push({index: i, player: aiPlayer});

            // Call Recursive Infinite Minimax
            // Next turn is opponent's (minimizing)
            const opponent = aiPlayer === 'X' ? 'O' : 'X';
            const score = minimaxInfinite(
                simBoard, 
                simHistory, 
                0, 
                -Infinity, 
                Infinity, 
                false, 
                maxDepth, 
                aiPlayer, 
                opponent
            );

            if (score > bestScore) {
                bestScore = score;
                bestMove = i;
            }
        }
        return bestMove;
    }

    // Classic Logic (unchanged)
    if (difficulty === Difficulty.IMPOSSIBLE && size === 3) maxDepth = 10;
    const moves = getSortedMoves(tempBoard, size);

    // Opening optimization
    const emptyCells = moves.length;
    if (emptyCells === size * size) {
        return Math.floor((size * size) / 2);
    }

    for (const i of moves) {
        tempBoard[i] = aiPlayer;
        const score = minimaxAB(tempBoard, 0, -Infinity, Infinity, false, size, maxDepth, aiPlayer);
        tempBoard[i] = null;

        if (score > bestScore) {
            bestScore = score;
            bestMove = i;
        }
    }
    return bestMove;
};


// --- MAIN AI ENTRY POINT ---

export const getAiMove = async (
  board: CellValue[],
  mode: GameMode,
  currentPlayer: 'O' | 'X',
  difficulty: Difficulty,
  moveHistory?: Move[] // Added history parameter
): Promise<number> => {
  
  const size = getBoardSize(mode);

  // 1. SIMPLE STRATEGIES
  
  // Easy: Random
  if (difficulty === Difficulty.EASY && Math.random() > 0.7) {
    return getRandomMove(board);
  }

  // Medium: Random mistake sometimes
  if (difficulty === Difficulty.MEDIUM && Math.random() > 0.9) {
    return getRandomMove(board);
  }

  // 2. HARD / IMPOSSIBLE -> USE LOCAL SOLVER
  // Now includes Infinite Mode in local solver logic for Impossible difficulty
  if (difficulty === Difficulty.IMPOSSIBLE || difficulty === Difficulty.HARD) {
      const move = getBestMoveLocal(board, size, currentPlayer, difficulty, mode, moveHistory);
      if (move !== -1) return move;
  }

  // 3. FALLBACK -> USE GEMINI API
  
  if (!process.env.API_KEY) {
    return getBestMoveLocal(board, size, currentPlayer, difficulty, mode, moveHistory);
  }

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      index: { type: Type.INTEGER, description: "Move index" },
    },
    required: ["index"],
  };

  let strategy = "";
  let temp = 0.4;

  const infiniteRule = mode === GameMode.INFINITE_3X3 
    ? `IMPORTANT: Infinite Mode. Max 3 marks per player. Placing a 4th mark removes your oldest mark (FIFO). 
       Current History: ${JSON.stringify(moveHistory)}. 
       Your oldest piece (if you have 3) will disappear after this move. Calculate the board state AFTER that disappearance.` 
    : "";

  switch (difficulty) {
    case Difficulty.EASY:
      strategy = "Play casually. Make some mistakes.";
      temp = 0.8;
      break;
    case Difficulty.MEDIUM:
      strategy = "Play smart but not perfect. Block obvious wins.";
      temp = 0.5;
      break;
    case Difficulty.HARD:
      strategy = "Play aggressively. Try to win.";
      temp = 0.2;
      break;
    case Difficulty.IMPOSSIBLE:
      strategy = "Play PERFECTLY. Calculate all outcomes. Do not lose.";
      temp = 0.0;
      break;
  }

  const prompt = `
    Play Tic Tac Toe. Mode: ${mode}.
    You are '${currentPlayer}'.
    Board state (0-indexed, null is empty): ${JSON.stringify(board)}.
    ${infiniteRule}
    ${strategy}
    Analyze the board. If you can win in this move, do it. If opponent can win in next move, BLOCK THEM.
    Return JSON with 'index' of the move.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: temp,
        thinkingConfig: { thinkingBudget: 0 } 
      },
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No text");
    
    const cleanedText = jsonText.replace(/```json|```/g, "").trim();
    const result = JSON.parse(cleanedText) as MoveResponse;
    
    if (board[result.index] !== null) {
      return getRandomMove(board);
    }
    
    return result.index;
  } catch (error) {
    console.error("AI Error:", error);
    return getBestMoveLocal(board, size, currentPlayer, difficulty, mode, moveHistory);
  }
};

const getRandomMove = (board: CellValue[]): number => {
  const available = board
    .map((val, idx) => (val === null ? idx : null))
    .filter((val) => val !== null) as number[];
  
  if (available.length === 0) return -1;
  return available[Math.floor(Math.random() * available.length)];
};