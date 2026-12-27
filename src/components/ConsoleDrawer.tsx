import React from 'react';
import { Terminal, Trash2, ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react';

interface ConsoleDrawerProps {
  logs: string[];
  error?: string;
  onClearLogs: () => void;
  isOpen: boolean;
  onToggle: () => void;
}

export const ConsoleDrawer: React.FC<ConsoleDrawerProps> = ({
  logs,
  error,
  onClearLogs,
  isOpen,
  onToggle
}) => {
  return (
    <div className="border-t border-slate-800 bg-slate-950 flex flex-col transition-all shrink-0">
      {/* Drawer Header */}
      <div 
        onClick={onToggle}
        className="h-9 sm:h-8 px-3 bg-slate-900/80 hover:bg-slate-900 border-b border-slate-800/80 flex items-center justify-between cursor-pointer select-none"
      >
        <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-semibold text-slate-300 min-w-0">
          <Terminal className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span className="truncate">Output & Terminal</span>
          {logs.length > 0 && (
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-800 text-slate-400 font-mono shrink-0">
              {logs.length}
            </span>
          )}
          {error && (
            <span className="flex items-center gap-1 text-[10px] px-1.5 py-0.2 rounded-full bg-rose-500/20 text-rose-400 font-medium shrink-0">
              <AlertTriangle className="w-3 h-3" />
              1 Error
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] text-slate-500 hidden md:inline mr-1 tracking-wider font-mono">
            crafted by <span className="text-slate-400 font-medium">Sudhanshu Ghosh</span>
          </span>
          {logs.length > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClearLogs();
              }}
              className="p-1 text-slate-500 hover:text-slate-300 rounded"
              title="Clear terminal logs"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          )}
          {isOpen ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronUp className="w-4 h-4 text-slate-400" />}
        </div>
      </div>

      {/* Drawer Content */}
      {isOpen && (
        <div className="h-28 overflow-y-auto p-3 font-mono text-xs text-slate-300 space-y-1 bg-slate-950/90">
          {logs.length === 0 && !error && (
            <div className="text-slate-600 italic select-none">
              Console outputs from print(...) and program messages will appear here.
            </div>
          )}

          {logs.map((log, index) => (
            <div key={index} className="leading-relaxed whitespace-pre-wrap break-all text-emerald-300">
              {log}
            </div>
          ))}

          {error && (
            <div className="p-2 rounded bg-rose-950/40 border border-rose-900/60 text-rose-300 whitespace-pre-wrap">
              ⚠️ {error}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

