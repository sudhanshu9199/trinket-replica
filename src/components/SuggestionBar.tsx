import React from 'react';
import { Eraser, AlertCircle, CheckCircle2, CornerDownLeft, Plus, Wand2 } from 'lucide-react';
import type { NextSuggestion, SyntaxDiagnostic } from '../types/turtle';

interface SuggestionBarProps {
  suggestion: NextSuggestion | null;
  onApplySuggestion: (text: string) => void;
  diagnostics: SyntaxDiagnostic[];
  onApplyFix: (replacement: string) => void;
  onQuickInsert: (snippet: string) => void;
  onClearCode: () => void;
}

export const SuggestionBar: React.FC<SuggestionBarProps> = ({
  suggestion,
  onApplySuggestion,
  diagnostics,
  onApplyFix,
  onQuickInsert,
  onClearCode
}) => {
  const firstError = diagnostics.find(d => d.severity === 'error');
  const firstWarning = diagnostics.find(d => d.severity === 'warning');
  const activeDiagnostic = firstError || firstWarning;

  return (
    <div className="bg-slate-900 border-b border-slate-800 p-2 sm:p-2.5 flex flex-col gap-1.5 sm:gap-2 select-none shrink-0">
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-1.5 sm:gap-2">
        {/* Next Word / Line Suggestion Card with Erase Option */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-1 min-w-0 w-full sm:w-auto">
          {/* Effective and short Erase Code button */}
          <button
            onClick={onClearCode}
            className="flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-md bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-all cursor-pointer active:scale-95 shrink-0"
            title="Erase all code in editor"
          >
            <Eraser className="w-3 h-3" />
            <span>Erase</span>
          </button>

          {suggestion ? (
            <div className="flex items-center gap-1.5 sm:gap-2 flex-1 min-w-0 overflow-hidden">
              <span className="text-[11px] sm:text-xs font-mono text-cyan-300 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/40 truncate min-w-0 flex-1">
                {suggestion.text.split('\n')[0]}
              </span>
              <span className="text-xs text-slate-400 hidden xl:inline truncate">
                {suggestion.description}
              </span>
              <button
                onClick={() => onApplySuggestion(suggestion.text)}
                className="flex items-center gap-1 bg-purple-600 hover:bg-purple-500 text-white text-[11px] sm:text-xs font-medium px-2 sm:px-2.5 py-1 rounded-md shadow-sm transition-transform active:scale-95 cursor-pointer shrink-0"
                title="Insert suggestion into editor (Tab)"
              >
                <CornerDownLeft className="w-3 h-3" />
                <span>Insert</span>
                <kbd className="hidden sm:inline text-[9px] bg-purple-800/60 px-1 py-0.2 rounded font-mono">
                  Tab
                </kbd>
              </button>
            </div>
          ) : (
            <span className="text-[11px] sm:text-xs text-slate-500 italic truncate">
              Type code for smart suggestions...
            </span>
          )}
        </div>

        {/* Real-Time Syntax Helper / Diagnostic Alert */}
        <div className="flex items-center gap-2 min-w-0">
          {activeDiagnostic ? (
            <div className={`flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs px-2 sm:px-2.5 py-1 rounded-md border w-full sm:w-auto min-w-0 ${
              activeDiagnostic.severity === 'error'
                ? 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
            }`}>
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate flex-1 min-w-0">
                Line {activeDiagnostic.line}: {activeDiagnostic.message}
              </span>
              {activeDiagnostic.replacement && (
                <button
                  onClick={() => onApplyFix(activeDiagnostic.replacement!)}
                  className="flex items-center gap-1 bg-rose-600 hover:bg-rose-500 text-white text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded transition-colors shrink-0"
                >
                  <Wand2 className="w-3 h-3" />
                  Fix
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-emerald-400 bg-emerald-500/10 px-2 py-0.5 sm:py-1 rounded-md border border-emerald-500/20 shrink-0">
              <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span>Syntax Clean</span>
            </div>
          )}
        </div>
      </div>

      {/* Quick-Action Insert Pills for Beginners */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 text-[11px] sm:text-xs">
        <span className="text-[10px] sm:text-[11px] text-slate-500 font-medium whitespace-nowrap shrink-0">
          Quick:
        </span>
        <button
          onClick={() => onQuickInsert('for i in range(4):\n    t.forward(100)\n    t.left(90)\n')}
          className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 whitespace-nowrap transition-colors shrink-0"
        >
          <Plus className="w-3 h-3 text-cyan-400" />
          <span>Square</span>
        </button>
        <button
          onClick={() => onQuickInsert('t.circle(60)\n')}
          className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 whitespace-nowrap transition-colors shrink-0"
        >
          <Plus className="w-3 h-3 text-pink-400" />
          <span>Circle</span>
        </button>
        <button
          onClick={() => onQuickInsert('for i in range(5):\n    t.forward(140)\n    t.right(144)\n')}
          className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 whitespace-nowrap transition-colors shrink-0"
        >
          <Plus className="w-3 h-3 text-amber-400" />
          <span>Star</span>
        </button>
        <button
          onClick={() => onQuickInsert('count = 5\nwhile count > 0:\n    print(count)\n    count = count - 1\n')}
          className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 whitespace-nowrap transition-colors shrink-0"
        >
          <Plus className="w-3 h-3 text-teal-400" />
          <span>While Loop</span>
        </button>
        <button
          onClick={() => onQuickInsert('colors = ["#ff0055", "#00f0ff", "#ffe600", "#39ff14"]\n')}
          className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 whitespace-nowrap transition-colors shrink-0"
        >
          <Plus className="w-3 h-3 text-purple-400" />
          <span>Rainbow Palette</span>
        </button>
        <button
          onClick={() => onQuickInsert('t.begin_fill()\n# draw shape\nt.end_fill()\n')}
          className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 whitespace-nowrap transition-colors shrink-0"
        >
          <Plus className="w-3 h-3 text-emerald-400" />
          <span>Fill Block</span>
        </button>
      </div>
    </div>
  );
};
