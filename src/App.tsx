import { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Header } from './components/Header';
import { SuggestionBar } from './components/SuggestionBar';
import { ActionPalette } from './components/ActionPalette';
import { CodeEditor } from './components/CodeEditor';
import { TurtleCanvas } from './components/TurtleCanvas';
import { ConsoleDrawer } from './components/ConsoleDrawer';
import { CheatSheetModal } from './components/CheatSheetModal';
import { ExportModal } from './components/ExportModal';
import { CODE_TEMPLATES } from './constants/templates';
import type { CodeTemplate, TurtleShape, TurtleState, NextSuggestion, SyntaxDiagnostic } from './types/turtle';
import { turtleEngine } from './services/customTurtleEngine';
import { skulptRunner } from './services/skulptRunner';
import { predictNextSuggestion, analyzePythonSyntax } from './services/suggestions';
import { sounds } from './services/soundEffects';

export function App() {
  // Current active template & code
  const [currentTemplate, setCurrentTemplate] = useState<CodeTemplate>(CODE_TEMPLATES[0]);
  const [code, setCode] = useState<string>(CODE_TEMPLATES[0].code);
  const [cursorLine, setCursorLine] = useState<number>(1);
  const [highlightLine, setHighlightLine] = useState<number | undefined>(undefined);

  // Suggestions & Syntax
  const [suggestion, setSuggestion] = useState<NextSuggestion | null>(null);
  const [diagnostics, setDiagnostics] = useState<SyntaxDiagnostic[]>([]);

  // Execution & Playback state
  const [engineMode, setEngineMode] = useState<'interactive' | 'skulpt'>('interactive');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(2.0);
  const [currentShape, setCurrentShape] = useState<TurtleShape>('turtle');
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Telemetry
  const [turtleState, setTurtleState] = useState<TurtleState>({
    x: 0,
    y: 0,
    heading: 0,
    isPenDown: true,
    penColor: '#38bdf8',
    fillColor: '#ec4899',
    penSize: 3,
    isFilling: false,
    visible: true,
    speed: 5
  });
  const [totalSteps, setTotalSteps] = useState<number>(0);
  const [currentStep, setCurrentStep] = useState<number>(0);

  // Logs & Console
  const [logs, setLogs] = useState<string[]>([]);
  const [error, setError] = useState<string | undefined>(undefined);
  const [isConsoleOpen, setIsConsoleOpen] = useState<boolean>(true);

  // Modals
  const [isCheatSheetOpen, setIsCheatSheetOpen] = useState<boolean>(false);
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);
  const [exportedImage, setExportedImage] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Initialize Canvas for Interactive Engine
  useEffect(() => {
    if (canvasRef.current) {
      turtleEngine.init(canvasRef.current);
      turtleEngine.showGrid = showGrid;
      turtleEngine.setSpeed(speedMultiplier);
      turtleEngine.setShape(currentShape);

      turtleEngine.onStepChange = (cmd, state) => {
        setTurtleState(state);
        if (cmd) {
          setHighlightLine(cmd.line);
          setCurrentStep(turtleEngine.getCurrentIndex());
        }
      };

      turtleEngine.onComplete = () => {
        setIsRunning(false);
        setIsPaused(false);
        setHighlightLine(undefined);

        // Victory celebration!
        confetti({
          particleCount: 60,
          spread: 60,
          origin: { y: 0.6 }
        });
      };

      turtleEngine.onPrint = (text) => {
        setLogs(prev => [...prev, text]);
      };
    }
  }, []);

  // Sync grid & settings with engine
  useEffect(() => {
    turtleEngine.showGrid = showGrid;
    turtleEngine.render();
  }, [showGrid]);

  useEffect(() => {
    turtleEngine.setSpeed(speedMultiplier);
  }, [speedMultiplier]);

  useEffect(() => {
    turtleEngine.setShape(currentShape);
  }, [currentShape]);

  useEffect(() => {
    sounds.enabled = soundEnabled;
  }, [soundEnabled]);

  // Recalculate smart suggestions and syntax diagnostics on code change
  useEffect(() => {
    const nextSug = predictNextSuggestion(code, cursorLine - 1);
    setSuggestion(nextSug);

    const diags = analyzePythonSyntax(code);
    setDiagnostics(diags);
  }, [code, cursorLine]);

  // Handle template selection
  const handleSelectTemplate = (tmpl: CodeTemplate) => {
    handleStop();
    setCurrentTemplate(tmpl);
    setCode(tmpl.code);
    setLogs([]);
    setError(undefined);
    setHighlightLine(undefined);

    if (engineMode === 'interactive') {
      turtleEngine.resetState();
      turtleEngine.render();
    } else {
      setTimeout(() => {
        runSkulptCode(tmpl.code);
      }, 50);
    }
  };

  // Run in Skulpt
  const runSkulptCode = async (codeToRun: string) => {
    setError(undefined);
    setLogs([]);
    setIsRunning(true);
    setIsPaused(false);

    sounds.playStart();
    const res = await skulptRunner.run(
      codeToRun,
      'skulpt-canvas-target',
      (txt) => setLogs(prev => [...prev, txt])
    );

    setIsRunning(false);
    if (!res.success) {
      setError(res.error);
      if (res.errorLine) setHighlightLine(res.errorLine);
      sounds.playError();
    } else {
      sounds.playFanfare();
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 }
      });
    }
  };

  // Run Program
  const handleRun = async () => {
    setError(undefined);
    setLogs([]);
    setIsRunning(true);
    setIsPaused(false);

    if (engineMode === 'interactive') {
      try {
        turtleEngine.runCode(code);
        setTotalSteps(turtleEngine.getQueueLength());
        setCurrentStep(0);
      } catch (err: any) {
        setIsRunning(false);
        setError(err.message || 'Execution error');
        sounds.playError();
      }
    } else {
      runSkulptCode(code);
    }
  };

  const handleStop = () => {
    setIsRunning(false);
    setIsPaused(false);
    setHighlightLine(undefined);
    turtleEngine.stop();
    skulptRunner.stop();
  };

  const handleReset = () => {
    handleStop();
    if (engineMode === 'interactive') {
      turtleEngine.resetState();
      turtleEngine.render();
      setTurtleState(turtleEngine.getState());
    } else {
      const container = document.getElementById('skulpt-canvas-target');
      if (container) {
        container.innerHTML = '';
      }
    }
    setLogs([]);
    setError(undefined);
    setHighlightLine(undefined);
  };

  const handlePauseToggle = () => {
    if (isPaused) {
      turtleEngine.resume();
      setIsPaused(false);
    } else {
      turtleEngine.pause();
      setIsPaused(true);
    }
  };

  const handleStepNext = () => {
    if (!isRunning) {
      setIsRunning(true);
      setIsPaused(true);
      turtleEngine.runCode(code);
      setTotalSteps(turtleEngine.getQueueLength());
      turtleEngine.pause();
    }
    turtleEngine.stepNext();
  };

  // Switch between Interactive and Skulpt Engine cleanly
  const handleToggleEngine = (mode: 'interactive' | 'skulpt') => {
    handleStop();
    setEngineMode(mode);

    if (mode === 'interactive') {
      setTimeout(() => {
        turtleEngine.render();
      }, 40);
    } else {
      // Auto-run current code in Skulpt so the student immediately sees the output
      setTimeout(() => {
        runSkulptCode(code);
      }, 80);
    }
  };

  // Insert code into editor
  const handleInsertCode = (snippet: string) => {
    setCode(prev => {
      const lines = prev.split('\n');
      const insertIdx = Math.min(cursorLine, lines.length);
      lines.splice(insertIdx, 0, snippet);
      return lines.join('\n');
    });
  };

  // Apply suggestion
  const handleApplySuggestion = (text: string) => {
    handleInsertCode(text);
  };

  // Quick auto-fix diagnostic
  const handleApplyFix = (replacement: string) => {
    const errorDiag = diagnostics.find(d => d.replacement);
    if (errorDiag && errorDiag.line) {
      const lines = code.split('\n');
      lines[errorDiag.line - 1] = replacement;
      setCode(lines.join('\n'));
    }
  };

  // Export Drawing Screenshot
  const handleOpenExport = () => {
    if (engineMode === 'interactive') {
      const imgData = turtleEngine.exportPNG();
      setExportedImage(imgData);
    } else {
      // For Skulpt, export canvas from target
      const skulptCanvas = document.querySelector('#skulpt-canvas-target canvas') as HTMLCanvasElement;
      if (skulptCanvas) {
        setExportedImage(skulptCanvas.toDataURL('image/png'));
      }
    }
    setIsExportOpen(true);
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      {/* 1. Header Bar */}
      <Header
        currentTemplate={currentTemplate}
        onSelectTemplate={handleSelectTemplate}
        isRunning={isRunning}
        onRun={handleRun}
        onStop={handleStop}
        onReset={handleReset}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled(!soundEnabled)}
        showGrid={showGrid}
        onToggleGrid={() => setShowGrid(!showGrid)}
        engineMode={engineMode}
        onToggleEngine={handleToggleEngine}
        onOpenCheatSheet={() => setIsCheatSheetOpen(true)}
        onOpenExport={handleOpenExport}
      />

      {/* 2. Main Workspace (Split Code Editor + Canvas) */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
        {/* Left Column: Smart Suggestion Bar + Interactive Palette + Monaco Code Editor + Output Drawer */}
        <div className="w-full md:w-1/2 lg:w-7/12 flex flex-col min-h-0 border-r border-slate-800">
          <SuggestionBar
            suggestion={suggestion}
            onApplySuggestion={handleApplySuggestion}
            diagnostics={diagnostics}
            onApplyFix={handleApplyFix}
            onQuickInsert={handleInsertCode}
          />

          <ActionPalette onInsertSnippet={handleInsertCode} />

          <div className="flex-1 min-h-0 relative">
            <CodeEditor
              code={code}
              onChange={setCode}
              onCursorChange={setCursorLine}
              highlightLine={highlightLine}
              onRunShortcut={handleRun}
            />
          </div>

          <ConsoleDrawer
            logs={logs}
            error={error}
            onClearLogs={() => setLogs([])}
            isOpen={isConsoleOpen}
            onToggle={() => setIsConsoleOpen(!isConsoleOpen)}
          />
        </div>

        {/* Right Column: Visual Turtle Animation Canvas & Telemetry HUD */}
        <div className="w-full md:w-1/2 lg:w-5/12 flex flex-col min-h-0 relative">
          <TurtleCanvas
            canvasRef={canvasRef}
            turtleState={turtleState}
            engineMode={engineMode}
            isRunning={isRunning}
            isPaused={isPaused}
            onPauseToggle={handlePauseToggle}
            onStepNext={handleStepNext}
            onStop={handleStop}
            onRun={handleRun}
            speedMultiplier={speedMultiplier}
            onSpeedChange={setSpeedMultiplier}
            currentShape={currentShape}
            onShapeChange={setCurrentShape}
            onDownloadPNG={handleOpenExport}
            onClear={handleReset}
            totalSteps={totalSteps}
            currentStep={currentStep}
          />
        </div>
      </div>

      {/* 3. Modals */}
      <CheatSheetModal
        isOpen={isCheatSheetOpen}
        onClose={() => setIsCheatSheetOpen(false)}
        onInsertCode={handleInsertCode}
      />

      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        imageDataUrl={exportedImage}
        code={code}
        projectTitle={currentTemplate.title}
      />
    </div>
  );
}

export default App;
