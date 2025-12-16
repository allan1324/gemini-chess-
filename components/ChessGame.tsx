import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Chess, Move } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { Controls } from './Controls';
import { Commentary } from './Commentary';
import { SkillLevel } from '../types';
import { getAIMoveAndCommentary } from '../services/geminiService';
import { Loader2, AlertCircle, Trophy } from 'lucide-react';

export const ChessGame: React.FC = () => {
  const [game, setGame] = useState(new Chess());
  const [skill, setSkill] = useState<SkillLevel>(SkillLevel.BEGINNER);
  const [aiThinking, setAiThinking] = useState(false);
  const [commentary, setCommentary] = useState<string>("");
  const [lastPlayerMove, setLastPlayerMove] = useState<string | null>(null);
  
  // To prevent React strict mode double-firing effects
  const processingTurn = useRef(false);

  // Safe mutation function
  const safeGameMutate = (modify: (g: Chess) => void) => {
    setGame((g) => {
      const update = new Chess(g.fen());
      modify(update);
      return update;
    });
  };

  const resetGame = () => {
    const newGame = new Chess();
    setGame(newGame);
    setCommentary("");
    setLastPlayerMove(null);
    setAiThinking(false);
    processingTurn.current = false;
  };

  const makeAMove = useCallback((move: { from: string; to: string; promotion?: string }) => {
    let result: Move | null = null;
    safeGameMutate((g) => {
      try {
        result = g.move(move);
      } catch (e) {
        // Invalid move
        result = null;
      }
    });
    return result; // null if illegal move
  }, []);

  const onDrop = (sourceSquare: string, targetSquare: string) => {
    if (game.turn() !== 'w' || game.isGameOver() || aiThinking) return false;

    const move = makeAMove({
      from: sourceSquare,
      to: targetSquare,
      promotion: 'q', // always promote to queen for simplicity for now
    });

    if (move === null) return false;

    // Move was valid
    setLastPlayerMove(move.san);
    return true;
  };

  // AI Turn Effect
  useEffect(() => {
    if (game.turn() === 'b' && !game.isGameOver() && !processingTurn.current) {
        const executeAiTurn = async () => {
            processingTurn.current = true;
            setAiThinking(true);

            // Small delay to make it feel like it's "seeing" the move
            await new Promise(r => setTimeout(r, 600));

            try {
                const legalMoves = game.moves();
                const fen = game.fen();
                
                // Call Gemini
                const response = await getAIMoveAndCommentary({
                    FEN: fen,
                    legal_moves: legalMoves,
                    player_move: lastPlayerMove || "e4", // Fallback for very first interaction if glitch
                    player_skill: skill
                });

                setCommentary(response.commentary);

                // Apply AI Move
                safeGameMutate((g) => {
                   try {
                     g.move(response.move);
                   } catch (e) {
                     // Fallback if AI hallucinates (rare with strict prompting)
                     const randomMove = legalMoves[Math.floor(Math.random() * legalMoves.length)];
                     g.move(randomMove);
                     setCommentary(`${response.commentary} (Note: I decided to play ${randomMove} instead to show mercy.)`);
                   }
                });

            } catch (error) {
                console.error("AI Turn Error", error);
                setCommentary("I'm momentarily bored by your gameplay. Let's pause.");
            } finally {
                setAiThinking(false);
                processingTurn.current = false;
            }
        };

        executeAiTurn();
    }
  }, [game, lastPlayerMove, skill]);

  // Game Over Status
  let gameStatus = "";
  if (game.isCheckmate()) {
    gameStatus = game.turn() === 'w' ? "You Lost. Predictable." : "You Won. A statistical anomaly.";
  } else if (game.isDraw()) {
    gameStatus = "Draw. How underwhelming.";
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full max-w-7xl mx-auto p-4 md:p-6">
      
      {/* Left Column: Board */}
      <div className="lg:col-span-8 flex flex-col gap-4">
        <div className="bg-snark-800 p-1 rounded-xl shadow-2xl border border-snark-700 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-snark-accent/20 to-transparent opacity-0 group-hover:opacity-10 transition-opacity pointer-events-none"></div>
            <Chessboard 
                position={game.fen()} 
                onPieceDrop={onDrop}
                customDarkSquareStyle={{ backgroundColor: '#334155' }}
                customLightSquareStyle={{ backgroundColor: '#94a3b8' }}
                boardWidth={undefined} // Responsive
                areArrowsAllowed={true}
                showBoardNotation={true}
            />
             {/* Game Over Overlay */}
             {game.isGameOver() && (
                <div className="absolute inset-0 bg-snark-900/80 z-10 flex flex-col items-center justify-center backdrop-blur-sm">
                    {game.isCheckmate() && game.turn() === 'w' ? (
                        <AlertCircle className="text-red-500 w-16 h-16 mb-4" />
                    ) : (
                        <Trophy className="text-yellow-500 w-16 h-16 mb-4" />
                    )}
                    <h2 className="text-3xl font-serif font-bold text-white mb-2 text-center">{gameStatus}</h2>
                    <button 
                        onClick={resetGame}
                        className="mt-4 px-6 py-2 bg-snark-accent hover:bg-violet-600 text-white rounded-lg font-medium transition-colors"
                    >
                        Play Again
                    </button>
                </div>
            )}
        </div>
        
        {/* Mobile-only commentary placement */}
        <div className="lg:hidden h-40">
            <Commentary text={commentary} isThinking={aiThinking} />
        </div>
      </div>

      {/* Right Column: Controls & Commentary */}
      <div className="lg:col-span-4 flex flex-col gap-6 h-full">
         <div className="hidden lg:block flex-1 min-h-[300px]">
            <Commentary text={commentary} isThinking={aiThinking} />
         </div>
         <Controls 
            skill={skill} 
            setSkill={setSkill} 
            onReset={resetGame} 
            isThinking={aiThinking} 
         />
      </div>
    </div>
  );
};