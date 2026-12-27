import React from 'react';
import { 
  Play, 
  Square, 
  RotateCcw, 
  Grid, 
  Volume2, 
  VolumeX, 
  BookOpen, 
  Zap, 
  Layers
} from 'lucide-react';
import { CODE_TEMPLATES } from '../constants/templates';
import type { CodeTemplate } from '../types/turtle';

interface HeaderProps {
  currentTemplate: CodeTemplate;
  onSelectTemplate: (template: CodeTemplate) => void;
  isRunning: boolean;
  onRun: () => void;
  onStop: () => void;
  onReset: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  showGrid: boolean;
  onToggleGrid: () => void;
  engineMode: 'interactive' | 'skulpt';
  onToggleEngine: (mode: 'interactive' | 'skulpt') => void;
  onOpenCheatSheet: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTemplate,
  onSelectTemplate,
  isRunning,
  onRun,
  onStop,
  onReset,
  soundEnabled,
  onToggleSound,
  showGrid,
  onToggleGrid,
  engineMode,
  onToggleEngine,
  onOpenCheatSheet
}) => {
  return (
    <header className="border-b border-slate-800 bg-slate-900/95 backdrop-blur-md px-3 py-2 md:px-4 md:py-0 md:h-16 flex flex-col md:flex-row md:items-center md:justify-between gap-2 sticky top-0 z-40 select-none shrink-0">
      {/* Row 1 on mobile / Left+Right on desktop */}
      <div className="flex items-center justify-between gap-2 min-w-0">
        {/* Brand & Title */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-400 to-cyan-400 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-base sm:text-xl font-bold">
            🐢
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <h1 className="text-sm sm:text-lg font-bold tracking-tight bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent m-0 leading-none truncate">
                TurtleTrinket
              </h1>
              <span className="hidden xs:inline-block sm:inline-block text-[9px] sm:text-[10px] uppercase font-bold tracking-wider px-1.5 sm:px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shrink-0">
                2026
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5 text-[10px] sm:text-[11px] truncate">
              <span className="text-slate-400 hidden sm:inline">
                School Python Studio
              </span>
              <span className="hidden sm:inline text-slate-600 font-bold">•</span>
              <span className="inline-flex items-center gap-1 text-slate-400 group cursor-default truncate">
                <span className="text-slate-500 font-light">by</span>
                <span className="font-medium bg-gradient-to-r from-slate-200 via-cyan-200 to-emerald-300 bg-clip-text text-transparent tracking-wide truncate">
                  Sudhanshu Ghosh
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* Mobile quick Run/Stop + utility icons (hidden on md+ where full right toolbar shows) */}
        <div className="flex md:hidden items-center gap-1.5 shrink-0">
          {!isRunning ? (
            <button
              onClick={onRun}
              className="flex items-center gap-1 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold px-3 py-1.5 rounded-lg shadow-md shadow-emerald-500/20 active:scale-95 cursor-pointer text-xs"
              title="Run Code"
            >
              <Play className="w-3.5 h-3.5 fill-slate-950" />
              <span>Run</span>
            </button>
          ) : (
            <button
              onClick={onStop}
              className="flex items-center gap-1 bg-rose-500 text-white font-bold px-3 py-1.5 rounded-lg shadow-md shadow-rose-500/20 active:scale-95 cursor-pointer text-xs"
              title="Stop Program"
            >
              <Square className="w-3.5 h-3.5 fill-white" />
              <span>Stop</span>
            </button>
          )}
          <button
            onClick={onReset}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-300 border border-slate-700/60 active:scale-95"
            title="Reset Canvas"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onToggleGrid}
            className={`p-1.5 rounded-lg border active:scale-95 ${
              showGrid
                ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-400'
                : 'bg-slate-800 border-slate-700/60 text-slate-400'
            }`}
            title="Toggle Grid"
          >
            <Grid className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onToggleSound}
            className={`p-1.5 rounded-lg border active:scale-95 ${
              soundEnabled
                ? 'bg-slate-800 border-slate-700/60 text-slate-300'
                : 'bg-slate-800/50 border-slate-700/40 text-slate-500'
            }`}
            title={soundEnabled ? 'Mute Sound' : 'Enable Sound'}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={onOpenCheatSheet}
            className="p-1.5 rounded-lg bg-slate-800 text-amber-400 border border-slate-700/60 active:scale-95"
            title="Cheat Sheet"
          >
            <BookOpen className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Lesson / Project Selector + Engine Toggle */}
      <div className="flex items-center gap-2 min-w-0 w-full md:w-auto">
        <div className="relative flex-1 md:flex-none min-w-0">
          <select
            value={currentTemplate.id}
            onChange={(e) => {
              const found = CODE_TEMPLATES.find(t => t.id === e.target.value);
              if (found) onSelectTemplate(found);
            }}
            className="w-full md:w-auto max-w-full bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs sm:text-sm font-medium py-1.5 px-2.5 sm:px-3 pr-7 rounded-lg border border-slate-700/80 focus:outline-none focus:ring-2 focus:ring-cyan-500 cursor-pointer transition-colors truncate"
          >
            {CODE_TEMPLATES.map((tmpl) => (
              <option key={tmpl.id} value={tmpl.id}>
                {tmpl.icon} {tmpl.title} ({tmpl.difficulty})
              </option>
            ))}
          </select>
        </div>

        {/* Engine switcher toggle (now visible on mobile too!) */}
        <div className="flex items-center bg-slate-800/80 p-0.5 rounded-lg border border-slate-700/60 text-[11px] sm:text-xs shrink-0">
          <button
            onClick={() => onToggleEngine('interactive')}
            className={`flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-md transition-all font-medium cursor-pointer ${
              engineMode === 'interactive'
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            title="Smooth animated 60 FPS simulator with step debugger & turtle avatars"
          >
            <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span>Sim</span>
            <span className="hidden lg:inline">ulator</span>
          </button>
          <button
            onClick={() => onToggleEngine('skulpt')}
            className={`flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-md transition-all font-medium cursor-pointer ${
              engineMode === 'skulpt'
                ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            title="Classic Skulpt Python 3 in-browser runtime"
          >
            <Layers className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span>Skulpt</span>
          </button>
        </div>
      </div>

      {/* Desktop Primary Actions & Controls */}
      <div className="hidden md:flex items-center gap-2 shrink-0">
        {/* Run / Stop Button */}
        {!isRunning ? (
          <button
            onClick={onRun}
            className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold px-4 py-2 rounded-xl shadow-lg shadow-emerald-500/25 transition-all transform active:scale-95 cursor-pointer text-sm"
            title="Run Code (Ctrl + Enter)"
          >
            <Play className="w-4 h-4 fill-slate-950" />
            <span>Run</span>
            <kbd className="hidden lg:inline-block text-[10px] bg-slate-950/20 text-slate-900 px-1.5 py-0.5 rounded font-mono">
              Ctrl+↵
            </kbd>
          </button>
        ) : (
          <button
            onClick={onStop}
            className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white font-bold px-4 py-2 rounded-xl shadow-lg shadow-rose-500/25 transition-all transform active:scale-95 cursor-pointer text-sm"
            title="Stop Program"
          >
            <Square className="w-4 h-4 fill-white" />
            <span>Stop</span>
          </button>
        )}

        <button
          onClick={onReset}
          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors border border-slate-700/60"
          title="Reset Canvas and Code"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {/* Grid toggle */}
        <button
          onClick={onToggleGrid}
          className={`p-2 rounded-lg border transition-colors ${
            showGrid 
              ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-400' 
              : 'bg-slate-800 border-slate-700/60 text-slate-400 hover:text-slate-200'
          }`}
          title="Toggle Cartesian Coordinate Grid"
        >
          <Grid className="w-4 h-4" />
        </button>

        {/* Sound toggle */}
        <button
          onClick={onToggleSound}
          className={`p-2 rounded-lg border transition-colors ${
            soundEnabled 
              ? 'bg-slate-800 border-slate-700/60 text-slate-300 hover:text-white' 
              : 'bg-slate-800/50 border-slate-700/40 text-slate-500'
          }`}
          title={soundEnabled ? 'Mute Sound Effects' : 'Enable Sound Effects'}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        {/* Cheat sheet button */}
        <button
          onClick={onOpenCheatSheet}
          className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-3 py-2 rounded-lg border border-slate-700/60 text-xs font-medium transition-colors"
          title="Python Turtle Cheat Sheet"
        >
          <BookOpen className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden lg:inline">Cheat Sheet</span>
        </button>
      </div>
    </header>
  );
};
