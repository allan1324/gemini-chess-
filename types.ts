export enum SkillLevel {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
}

export interface AIResponse {
  move: string;
  commentary: string;
}

export interface GameState {
  fen: string;
  isGameOver: boolean;
  result: string | null; // "Checkmate", "Draw", etc.
  turn: 'w' | 'b';
  history: string[];
}

export interface AIRequestPayload {
  FEN: string;
  legal_moves: string[];
  player_move: string;
  player_skill: SkillLevel;
}