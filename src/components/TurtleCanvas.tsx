import React, { useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  StepForward, 
  Square, 
  Gauge, 
  Compass, 
  MapPin, 
  PenTool, 
  Download, 
  RotateCcw,
  Zap,
  Layers
} from 'lucide-react';
import type { TurtleShape, TurtleState } from '../types/turtle';
import { turtleEngine } from '../services/customTurtleEngine';

interface TurtleCanvasProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  turtleState: TurtleState;
  engineMode: 'interactive' | 'skulpt';
  isRunning: boolean;
  isPaused: boolean;
  onPauseToggle: () => void;
  onStepNext: () => void;
  onStop: () => void;
  onRun?: () => void;
  speedMultiplier: number;
  onSpeedChange: (speed: number) => void;
  currentShape: TurtleShape;
  onShapeChange: (shape: TurtleShape) => void;
  onDownloadPNG: () => void;
  onClear: () => void;
  totalSteps: number;
  currentStep: number;
}

export const TurtleCanvas: React.FC<TurtleCanvasProps> = ({
  canvasRef,
  turtleState,
  engineMode,
  isRunning,
  isPaused,
  onPauseToggle,
  onStepNext,
  onStop,
  onRun,
  speedMultiplier,
  onSpeedChange,
  currentShape,
  onShapeChange,
  onDownloadPNG,
  onClear,
  totalSteps,
  currentStep
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Resize canvas to fill container while keeping sharp high-DPI resolution
  useEffect(() => {
    const handleResize = () => {
      if (!canvasRef.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const canvas = canvasRef.current;
      
      const width = Math.floor(rect.width);
      const height = Math.floor(rect.height) - 52; // Account for bottom controls height

      if (width > 50 && height > 50 && (canvas.width !== width || canvas.height !== height)) {
        canvas.width = width;
        canvas.height = height;
        turtleEngine.render();
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [canvasRef]);

  // When engine mode changes, re-render the interactive canvas so visuals never vanish
  useEffect(() => {
    if (engineMode === 'interactive' && canvasRef.current) {
      turtleEngine.render();
    }
  }, [engineMode, canvasRef]);

  const shapes: { id: TurtleShape; label: string; icon: string }[] = [
    { id: 'turtle', label: 'Turtle', icon: '🐢' },
    { id: 'rocket', label: 'Rocket', icon: '🚀' },
    { id: 'wand', label: 'Wand', icon: '🪄' },
    { id: 'robot', label: 'Robot', icon: '🤖' },
    { id: 'arrow', label: 'Classic', icon: '🔺' },
  ];

  return (
    <div 
      ref={containerRef}
      className="w-full h-full relative flex flex-col bg-slate-900 border-l border-slate-800 overflow-hidden select-none"
    >
      {/* Top Telemetry HUD Badge */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-20 pointer-events-none">
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-950/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-800 text-xs shadow-lg">
          {/* Active Engine Indicator */}
          <div className="flex items-center gap-1 font-semibold text-xs pr-1 border-r border-slate-700/60">
            {engineMode === 'interactive' ? (
              <span className="flex items-center gap-1 text-cyan-400">
                <Zap className="w-3.5 h-3.5 fill-cyan-400/20" />
                <span>Interactive</span>
              </span>
            ) : (
              <span className="flex items-center gap-1 text-amber-400">
                <Layers className="w-3.5 h-3.5" />
                <span>Skulpt Python</span>
              </span>
            )}
          </div>

          {/* Coordinates */}
          <div className="flex items-center gap-1 text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-cyan-400" />
            <span className="font-mono">
              X: {Math.round(turtleState.x)}, Y: {Math.round(turtleState.y)}
            </span>
          </div>

          <span className="text-slate-700">|</span>

          {/* Heading Angle */}
          <div className="flex items-center gap-1 text-slate-300">
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-mono">{Math.round(turtleState.heading)}°</span>
          </div>

          <span className="text-slate-700">|</span>

          {/* Pen State */}
          <div className="flex items-center gap-1">
            <PenTool className="w-3.5 h-3.5 text-purple-400" />
            <span className={`font-medium ${turtleState.isPenDown ? 'text-emerald-400' : 'text-slate-400'}`}>
              {turtleState.isPenDown ? 'Drawing' : 'Up'}
            </span>
            <span 
              className="w-2.5 h-2.5 rounded-full inline-block border border-white/20 ml-1"
              style={{ backgroundColor: turtleState.penColor }}
              title={`Pen Color: ${turtleState.penColor}`}
            />
          </div>

          {/* Progress if running in interactive mode */}
          {isRunning && engineMode === 'interactive' && totalSteps > 0 && (
            <>
              <span className="text-slate-700">|</span>
              <span className="text-cyan-400 font-mono text-[11px]">
                Step {currentStep}/{totalSteps}
              </span>
            </>
          )}
        </div>

        {/* Quick Canvas Actions */}
        <div className="flex items-center gap-1 pointer-events-auto">
          <button
            onClick={onClear}
            className="p-1.5 rounded-lg bg-slate-950/80 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 backdrop-blur-md transition-colors"
            title="Clear Canvas"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onDownloadPNG}
            className="p-1.5 rounded-lg bg-slate-950/80 hover:bg-slate-800 text-slate-400 hover:text-cyan-400 border border-slate-800 backdrop-blur-md transition-colors"
            title="Download PNG Screenshot"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Drawing Area: Both views are permanently in the DOM so state is never lost */}
      <div className="flex-1 w-full h-full relative overflow-hidden bg-slate-900 flex items-center justify-center">
        {/* 1. Interactive 60 FPS Canvas (stays in DOM, toggled with display style) */}
        <canvas
          ref={canvasRef as any}
          style={{ display: engineMode === 'interactive' ? 'block' : 'none' }}
          className="w-full h-full cursor-crosshair"
        />

        {/* 2. Skulpt Python Container (stays in DOM, toggled with display style) */}
        <div 
          style={{ display: engineMode === 'skulpt' ? 'flex' : 'none' }}
          className="w-full h-full p-4 overflow-auto flex-col items-center justify-center"
        >
          <div 
            id="skulpt-canvas-target"
            className="relative inline-block mx-auto rounded-xl shadow-2xl bg-slate-950 border border-slate-800/80"
          />
        </div>
      </div>

      {/* Bottom Playback & Control Bar */}
      <div className="border-t border-slate-800/80 bg-slate-950/90 backdrop-blur-md px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 z-20">
        {engineMode === 'interactive' ? (
          <>
            {/* Interactive Step Debugger Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={onPauseToggle}
                disabled={!isRunning}
                className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all ${
                  isRunning 
                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700 cursor-pointer' 
                    : 'bg-slate-900 text-slate-600 border-slate-800 cursor-not-allowed'
                }`}
              >
                {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
                <span>{isPaused ? 'Resume' : 'Pause'}</span>
              </button>

              <button
                onClick={onStepNext}
                className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-slate-700/80 transition-all cursor-pointer"
                title="Execute next line step-by-step"
              >
                <StepForward className="w-3.5 h-3.5" />
                <span>Step</span>
              </button>

              {isRunning && (
                <button
                  onClick={onStop}
                  className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-all cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>Stop</span>
                </button>
              )}
            </div>

            {/* Speed Slider */}
            <div className="flex items-center gap-2 min-w-[150px] max-w-[210px]">
              <Gauge className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <input
                type="range"
                min="0.25"
                max="15"
                step="0.25"
                value={speedMultiplier >= 900 ? 15 : speedMultiplier}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  onSpeedChange(val >= 15 ? 999 : val);
                }}
                className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />
              <span className="text-[11px] font-mono text-cyan-300 w-12 shrink-0">
                {speedMultiplier >= 900 ? '⚡Instant' : `${speedMultiplier}x`}
              </span>
            </div>

            {/* Turtle Avatar Chooser */}
            <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800">
              {shapes.map((s) => (
                <button
                  key={s.id}
                  onClick={() => onShapeChange(s.id)}
                  className={`px-2 py-1 rounded text-xs transition-colors flex items-center gap-1 ${
                    currentShape === s.id
                      ? 'bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title={`Use ${s.label} avatar`}
                >
                  <span>{s.icon}</span>
                  <span className="hidden xl:inline">{s.label}</span>
                </button>
              ))}
            </div>
          </>
        ) : (
          /* Skulpt Engine Bottom Bar */
          <div className="w-full flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="text-amber-400 font-semibold flex items-center gap-1.5">
                <Layers className="w-4 h-4" />
                <span>Skulpt Python 3 Standard Engine</span>
              </span>
              <span className="text-slate-500 hidden sm:inline">
                (Full Python standard library compliance)
              </span>
            </div>
            <div className="flex items-center gap-2">
              {onRun && (
                <button
                  onClick={onRun}
                  disabled={isRunning}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-colors shadow-sm cursor-pointer disabled:opacity-50"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Run in Skulpt</span>
                </button>
              )}
              {isRunning && (
                <button
                  onClick={onStop}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/30 hover:bg-rose-500/20 transition-colors"
                >
                  <Square className="w-3 h-3 fill-current" />
                  <span>Stop</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
