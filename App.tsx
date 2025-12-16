import React from 'react';
import { ChessGame } from './components/ChessGame';
import { Crown } from 'lucide-react';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-snark-900 text-slate-200 flex flex-col overflow-y-auto">
      {/* Header */}
      <header className="border-b border-snark-700 bg-snark-900/90 sticky top-0 z-50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-snark-accent to-blue-600 p-2 rounded-lg shadow-lg">
                <Crown className="text-white w-6 h-6" />
            </div>
            <div>
                <h1 className="font-serif font-bold text-xl md:text-2xl tracking-tight text-white">
                Grandmaster <span className="text-snark-accent">Snark</span>
                </h1>
                <p className="text-xs text-slate-400 font-mono hidden md:block">
                    AI-POWERED CHESS OPPONENT • v1.0
                </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {!process.env.API_KEY && (
              <div className="bg-red-500/10 border border-red-500/50 text-red-200 px-3 py-1 rounded text-xs font-mono">
                MISSING API_KEY
              </div>
            )}
            <a 
                href="https://github.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-slate-400 hover:text-white transition-colors text-sm font-medium"
            >
                About
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-start py-8">
        <ChessGame />
      </main>
    </div>
  );
};

export default App;