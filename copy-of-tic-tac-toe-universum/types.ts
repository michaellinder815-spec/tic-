
export type Player = 'X' | 'O';
export type CellValue = Player | null;

export enum GameMode {
  CLASSIC_3X3 = '3x3',
  CLASSIC_4X4 = '4x4',
  CLASSIC_5X5 = '5x5',
  INFINITE_3X3 = 'infinite-3x3'
}

export enum Opponent {
  HUMAN = 'HUMAN',
  AI = 'AI'
}

export enum Difficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD',
  IMPOSSIBLE = 'IMPOSSIBLE'
}

export interface Move {
    index: number;
    player: Player;
}

export interface GameConfig {
  mode: GameMode;
  opponent: Opponent;
  difficulty: Difficulty;
}

export interface GameState {
  board: CellValue[];
  currentPlayer: Player;
  winner: Player | 'DRAW' | null;
  winningLine: number[] | null;
}

export interface GameStats {
  xWins: number;
  oWins: number;
  draws: number;
}

export interface PlayerNames {
  x: string;
  o: string;
}

export interface PlayerFlags {
  x: string; // 'pride' or ISO country code (e.g., 'de', 'us')
  o: string;
}
