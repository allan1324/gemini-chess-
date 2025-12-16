import React, { useEffect, useRef } from 'react';
import { Bot, MessageSquareQuote } from 'lucide-react';

interface CommentaryProps {
  text: string;
  isThinking: boolean;
}

export const Commentary: React.FC<CommentaryProps> = ({ text, isThinking }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll logic if we had a history list, keeping it simple for now
  
  return (
    <div className="bg-snark-800 rounded-xl border border-snark-700 shadow-xl flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-snark-700 bg-snark-900/50 flex items-center gap-2">
        <Bot className={`text-snark-accent ${isThinking ? 'animate-pulse' : ''}`} size={24} />
        <h2 className="font-serif font-bold text-lg text-slate-200">Gemini</h2>
        {isThinking && (
          <span className="text-xs text-snark-accent font-mono animate-pulse ml-auto">
            Judging you...
          </span>
        )}
      </div>
      
      <div className="p-6 flex-1 flex flex-col justify-center items-center relative min-h-[150px]">
        {!text && !isThinking && (
            <div className="text-slate-500 text-center italic">
                "Make a move. I haven't got all eternity."
            </div>
        )}
        
        {text && (
            <div className="relative w-full">
                 <MessageSquareQuote className="absolute -top-4 -left-2 text-snark-700 opacity-50" size={40} />
                 <p className="text-lg md:text-xl font-medium text-slate-200 text-center leading-relaxed font-serif italic z-10 relative">
                    "{text}"
                 </p>
            </div>
        )}
      </div>
    </div>
  );
};