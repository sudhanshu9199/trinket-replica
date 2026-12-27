import React from 'react';
import { 
  ArrowUp, 
  ArrowDown, 
  RotateCcw, 
  RotateCw, 
  Circle, 
  Palette, 
  Repeat, 
  Sparkles,
  PenTool
} from 'lucide-react';
import { sounds } from '../services/soundEffects';

interface ActionPaletteProps {
  onInsertSnippet: (snippet: string) => void;
}

export const ActionPalette: React.FC<ActionPaletteProps> = ({ onInsertSnippet }) => {
  const colors = [
    '#38bdf8', // Cyan
    '#f43f5e', // Rose
    '#22c55e', // Emerald
    '#fbbf24', // Amber
    '#a855f7', // Purple
    '#ec4899', // Pink
    '#ffffff', // White
    '#000000', // Black
  ];

  const handleAction = (code: string) => {
    sounds.playPenTick();
    onInsertSnippet(code + '\n');
  };

  return (
    <div className="bg-slate-900 border-b border-slate-800 p-2 sm:p-2.5 flex flex-col gap-1.5 sm:gap-2 select-none shrink-0">
      <div className="flex items-center justify-between text-[11px] sm:text-xs text-slate-400 font-semibold px-1">
        <span className="flex items-center gap-1.5 text-cyan-400">
          <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          <span>Interactive Visual Controls</span>
        </span>
        <span className="text-[10px] sm:text-[11px] text-slate-500 sm:hidden">
          Swipe →
        </span>
        <span className="text-[11px] text-slate-500 hidden sm:inline">
          Click any action to generate Python code
        </span>
      </div>

      <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 text-[11px] sm:text-xs pb-0.5">
        {/* Movements */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 shrink-0">
          <button
            onClick={() => handleAction('t.forward(100)')}
            className="flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors whitespace-nowrap"
            title="Move Forward 100 pixels"
          >
            <ArrowUp className="w-3.5 h-3.5 text-emerald-400" />
            <span>Forward 100</span>
          </button>
          <button
            onClick={() => handleAction('t.backward(60)')}
            className="flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors whitespace-nowrap"
            title="Move Backward 60 pixels"
          >
            <ArrowDown className="w-3.5 h-3.5 text-amber-400" />
            <span>Back 60</span>
          </button>
        </div>

        {/* Rotations */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 shrink-0">
          <button
            onClick={() => handleAction('t.left(90)')}
            className="flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors whitespace-nowrap"
            title="Turn Left 90°"
          >
            <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
            <span>Left 90°</span>
          </button>
          <button
            onClick={() => handleAction('t.right(90)')}
            className="flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors whitespace-nowrap"
            title="Turn Right 90°"
          >
            <RotateCw className="w-3.5 h-3.5 text-cyan-400" />
            <span>Right 90°</span>
          </button>
          <button
            onClick={() => handleAction('t.right(144)')}
            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 font-mono text-[11px] transition-colors whitespace-nowrap"
            title="Turn 144° (Golden Star Angle)"
          >
            ★ 144°
          </button>
          <button
            onClick={() => handleAction('t.left(60)')}
            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-purple-300 font-mono text-[11px] transition-colors whitespace-nowrap"
            title="Turn 60° (Hexagon Angle)"
          >
            60°
          </button>
        </div>

        {/* Shapes & Curves */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 shrink-0">
          <button
            onClick={() => handleAction('t.circle(60)')}
            className="flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors whitespace-nowrap"
            title="Draw a Circle"
          >
            <Circle className="w-3.5 h-3.5 text-pink-400" />
            <span>Circle 60</span>
          </button>
          <button
            onClick={() => handleAction('t.dot(25)')}
            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] transition-colors whitespace-nowrap"
            title="Draw a Filled Dot"
          >
            • Dot
          </button>
        </div>

        {/* Pen Control */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 shrink-0">
          <button
            onClick={() => handleAction('t.penup()')}
            className="flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] transition-colors whitespace-nowrap"
            title="Lift Pen Up (Stop Drawing)"
          >
            <PenTool className="w-3 h-3 text-slate-400" />
            <span>Pen Up</span>
          </button>
          <button
            onClick={() => handleAction('t.pendown()')}
            className="flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-emerald-400 text-[11px] transition-colors whitespace-nowrap"
            title="Put Pen Down (Start Drawing)"
          >
            <PenTool className="w-3 h-3 text-emerald-400" />
            <span>Pen Down</span>
          </button>
        </div>

        {/* Color Palette Swatches */}
        <div className="flex items-center gap-1 bg-slate-950 px-2 py-1 rounded-lg border border-slate-800 shrink-0">
          <Palette className="w-3.5 h-3.5 text-slate-400 mr-1" />
          {colors.map((c) => (
            <button
              key={c}
              onClick={() => handleAction(`t.color("${c}")`)}
              className="w-4 h-4 rounded-full border border-white/20 transition-transform hover:scale-125 shrink-0"
              style={{ backgroundColor: c }}
              title={`Set color to ${c}`}
            />
          ))}
        </div>

        {/* Quick Loops */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 shrink-0">
          <button
            onClick={() => handleAction('for i in range(4):\n    t.forward(100)\n    t.left(90)')}
            className="flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 text-[11px] transition-colors whitespace-nowrap"
            title="Repeat 4 times (Square)"
          >
            <Repeat className="w-3 h-3 text-cyan-400" />
            <span>Loop 4x</span>
          </button>
        </div>
      </div>
    </div>
  );
};

