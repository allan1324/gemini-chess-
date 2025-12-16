import React from 'react';
import { SkillLevel } from '../types';
import { RefreshCw, RotateCcw } from 'lucide-react';

interface ControlsProps {
  skill: SkillLevel;
  setSkill: (skill: SkillLevel) => void;
  onReset: () => void;
  isThinking: boolean;
}

export const Controls: React.FC<ControlsProps> = ({ skill, setSkill, onReset, isThinking }) => {
  return (
    <div className="bg-snark-800 p-6 rounded-xl border border-snark-700 shadow-xl flex flex-col gap-6">
      <div>
        <label className="text-xs font-mono text-slate-400 uppercase tracking-widest mb-2 block">
          Opponent Skill
        </label>
        <div className="flex bg-snark-900 p-1 rounded-lg">
          {Object.values(SkillLevel).map((level) => (
            <button
              key={level}
              onClick={() => setSkill(level)}
              disabled={isThinking}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all duration-200 capitalize ${
                skill === level
                  ? 'bg-snark-700 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs font-mono text-slate-400 uppercase tracking-widest mb-2 block">
          Game Actions
        </label>
        <button
          onClick={onReset}
          disabled={isThinking}
          className="w-full flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 text-white py-3 px-4 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <RotateCcw size={18} />
          Reset Board
        </button>
      </div>

      <div className="mt-auto">
        <div className="text-xs text-slate-500 text-center font-mono">
          Powered by Gemini 2.5 Flash
        </div>
      </div>
    </div>
  );
};