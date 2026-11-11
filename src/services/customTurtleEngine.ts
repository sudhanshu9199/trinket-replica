import type { TurtleCommand, TurtleShape, TurtleState } from '../types/turtle';
import { sounds } from './soundEffects';

interface DrawSegment {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  color: string;
  width: number;
}

interface FillPolygon {
  points: { x: number; y: number }[];
  color: string;
}

interface StampItem {
  x: number;
  y: number;
  heading: number;
  color: string;
  shape: TurtleShape;
}

export class CustomTurtleEngine {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;

  // Visual state
  private state: TurtleState = {
    x: 0,
    y: 0,
    heading: 0, // 0 = East, 90 = North
    isPenDown: true,
    penColor: '#38bdf8',
    fillColor: '#ec4899',
    penSize: 3,
    isFilling: false,
    visible: true,
    speed: 5
  };

  private currentShape: TurtleShape = 'turtle';
  private segments: DrawSegment[] = [];
  private currentFillPoints: { x: number; y: number }[] = [];
  private filledPolygons: FillPolygon[] = [];
  private stamps: StampItem[] = [];
  private bgColor: string = '#0f172a';

  // Execution queue
  private commandQueue: TurtleCommand[] = [];
  private currentCommandIndex: number = 0;
  private isPaused: boolean = false;
  private isRunning: boolean = false;
  private animationFrameId: number | null = null;

  // Playback parameters
  public speedMultiplier: number = 1.0; // 0.2 to 10, or 999 for instant
  public showGrid: boolean = true;
  public onStepChange?: (command: TurtleCommand | null, state: TurtleState) => void;
  public onComplete?: () => void;
  public onPrint?: (text: string) => void;

  constructor() {
    this.resetState();
  }

  public init(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.render();
  }

  public setShape(shape: TurtleShape) {
    this.currentShape = shape;
    this.render();
  }

  public setSpeed(multiplier: number) {
    this.speedMultiplier = multiplier;
  }

  public resetState() {
    this.state = {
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
    };
    this.segments = [];
    this.currentFillPoints = [];
    this.filledPolygons = [];
    this.stamps = [];
    this.commandQueue = [];
    this.currentCommandIndex = 0;
    this.isPaused = false;
    this.isRunning = false;
    this.bgColor = '#0f172a';

    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  // Parses Python turtle code into an executable command queue
  public parsePythonCode(code: string): TurtleCommand[] {
    const commands: TurtleCommand[] = [];
    const lines = code.split('\n');

    let cmdId = 0;
    const variables: Record<string, any> = {};

    // Helper to evaluate simple expressions like (i * 3 + 5), colors[i % 6], etc.
    const evalExpr = (expr: string, context: Record<string, any>): any => {
      const trimmed = expr.trim();
      if (!trimmed) return 0;

      // String literal
      if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
        return trimmed.slice(1, -1);
      }

      // Check context variable
      if (context[trimmed] !== undefined) {
        return context[trimmed];
      }

      // Array indexing: e.g. colors[i % 6]
      const arrayIndexMatch = trimmed.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\[(.+)\]$/);
      if (arrayIndexMatch) {
        const arrName = arrayIndexMatch[1];
        const idxExpr = arrayIndexMatch[2];
        const arr = context[arrName] || variables[arrName];
        if (Array.isArray(arr)) {
          const idx = Number(evalExpr(idxExpr, context));
          return arr[((idx % arr.length) + arr.length) % arr.length];
        }
      }

      // Number
      const num = Number(trimmed);
      if (!isNaN(num)) return num;

      // Safe arithmetic evaluation for standard loops
      try {
        // Replace known variables
        let sanitized = trimmed;
        for (const [k, v] of Object.entries({ ...variables, ...context })) {
          if (typeof v === 'number') {
            const regex = new RegExp(`\\b${k}\\b`, 'g');
            sanitized = sanitized.replace(regex, String(v));
          }
        }
        // Only allow safe math characters
        if (/^[0-9+\-*/%().\s]+$/.test(sanitized)) {
          // eslint-disable-next-line no-eval
          return Function(`'use strict'; return (${sanitized})`)();
        }
      } catch {
        // fallback
      }

      return trimmed;
    };

    // Recursive line parser supporting loops
    const parseBlock = (lineIdx: number, parentContext: Record<string, any> = {}): number => {
      let i = lineIdx;
      while (i < lines.length) {
        const rawLine = lines[i];
        const trimmed = rawLine.trim();
        const currentIndent = rawLine.search(/\S/);

        if (!trimmed || trimmed.startsWith('#')) {
          i++;
          continue;
        }

        // Color list assignment: colors = ["#ff0055", "#00f0ff", ...]
        const listMatch = trimmed.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*\[(.*)\]$/);
        if (listMatch) {
          const varName = listMatch[1];
          const elements = listMatch[2].split(',').map(s => {
            const clean = s.trim();
            if ((clean.startsWith('"') && clean.endsWith('"')) || (clean.startsWith("'") && clean.endsWith("'"))) {
              return clean.slice(1, -1);
            }
            return clean;
          });
          variables[varName] = elements;
          i++;
          continue;
        }

        // Variable assignment: size = 100
        const varMatch = trimmed.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*(.+)$/);
        if (varMatch && !trimmed.startsWith('for ') && !trimmed.startsWith('def ') && !trimmed.includes('(')) {
          variables[varMatch[1]] = evalExpr(varMatch[2], parentContext);
          i++;
          continue;
        }

        // For loop parsing: for i in range(4): or for _ in range(36):
        const forMatch = trimmed.match(/^for\s+([a-zA-Z_][a-zA-Z0-9_]*)\s+in\s+range\(([^)]+)\):$/);
        if (forMatch) {
          const loopVar = forMatch[1];
          const rangeArgs = forMatch[2].split(',').map(s => Number(evalExpr(s, parentContext)));
          let start = 0;
          let end = 0;
          let step = 1;

          if (rangeArgs.length === 1) {
            end = rangeArgs[0];
          } else if (rangeArgs.length === 2) {
            start = rangeArgs[0];
            end = rangeArgs[1];
          } else if (rangeArgs.length >= 3) {
            start = rangeArgs[0];
            end = rangeArgs[1];
            step = rangeArgs[2];
          }

          // Safety bounds to prevent runaway browser freezes
          end = Math.min(end, 200);

          // Find loop body lines
          const bodyLinesStart = i + 1;
          let bodyLinesEnd = bodyLinesStart;
          while (bodyLinesEnd < lines.length) {
            const bodyLine = lines[bodyLinesEnd];
            const bodyTrimmed = bodyLine.trim();
            if (!bodyTrimmed || bodyTrimmed.startsWith('#')) {
              bodyLinesEnd++;
              continue;
            }
            const bodyIndent = bodyLine.search(/\S/);
            if (bodyIndent <= currentIndent) {
              break;
            }
            bodyLinesEnd++;
          }

          // Execute iterations into commands
          for (let val = start; step > 0 ? val < end : val > end; val += step) {
            const iterContext = { ...parentContext, [loopVar]: val };
            let subLine = bodyLinesStart;
            while (subLine < bodyLinesEnd) {
              const bodyRaw = lines[subLine];
              const bodyT = bodyRaw.trim();
              if (bodyT && !bodyT.startsWith('#')) {
                parseSingleLine(bodyRaw, subLine + 1, iterContext);
              }
              subLine++;
            }
          }

          i = bodyLinesEnd;
          continue;
        }

        // Standard commands
        parseSingleLine(rawLine, i + 1, parentContext);
        i++;
      }
      return i;
    };

    const parseSingleLine = (rawLine: string, lineNum: number, context: Record<string, any>) => {
      const trimmed = rawLine.trim();

      // print(...)
      const printMatch = trimmed.match(/^print\((.*)\)$/);
      if (printMatch) {
        const val = evalExpr(printMatch[1], context);
        commands.push({
          id: cmdId++,
          type: 'print',
          args: [String(val)],
          line: lineNum,
          text: trimmed
        });
        return;
      }

      // turtle.bgcolor(...) or turtle.Screen().bgcolor(...)
      const bgMatch = trimmed.match(/^(?:turtle|turtle\.Screen\(\)|Screen\(\)|screen)\.bgcolor\((.*)\)$/);
      if (bgMatch) {
        const color = evalExpr(bgMatch[1], context);
        commands.push({
          id: cmdId++,
          type: 'bgcolor',
          args: [color],
          line: lineNum,
          text: trimmed
        });
        return;
      }

      // t.command(...)
      const turtleMatch = trimmed.match(/^(?:t|turtle)\.([a-zA-Z_][a-zA-Z0-9_]*)(?:\((.*)\))?$/);
      if (turtleMatch) {
        const method = turtleMatch[1];
        const rawArgs = turtleMatch[2] ? turtleMatch[2].split(',').map(s => evalExpr(s, context)) : [];

        switch (method) {
          case 'forward':
          case 'fd':
            commands.push({ id: cmdId++, type: 'forward', args: [rawArgs[0] ?? 100], line: lineNum, text: trimmed });
            break;
          case 'backward':
          case 'bk':
          case 'back':
            commands.push({ id: cmdId++, type: 'backward', args: [rawArgs[0] ?? 100], line: lineNum, text: trimmed });
            break;
          case 'left':
          case 'lt':
            commands.push({ id: cmdId++, type: 'left', args: [rawArgs[0] ?? 90], line: lineNum, text: trimmed });
            break;
          case 'right':
          case 'rt':
            commands.push({ id: cmdId++, type: 'right', args: [rawArgs[0] ?? 90], line: lineNum, text: trimmed });
            break;
          case 'goto':
          case 'setpos':
          case 'setposition':
            commands.push({ id: cmdId++, type: 'goto', args: [rawArgs[0] ?? 0, rawArgs[1] ?? 0], line: lineNum, text: trimmed });
            break;
          case 'setx':
            commands.push({ id: cmdId++, type: 'setx', args: [rawArgs[0] ?? 0], line: lineNum, text: trimmed });
            break;
          case 'sety':
            commands.push({ id: cmdId++, type: 'sety', args: [rawArgs[0] ?? 0], line: lineNum, text: trimmed });
            break;
          case 'setheading':
          case 'seth':
            commands.push({ id: cmdId++, type: 'setheading', args: [rawArgs[0] ?? 0], line: lineNum, text: trimmed });
            break;
          case 'circle':
            commands.push({ id: cmdId++, type: 'circle', args: [rawArgs[0] ?? 50, rawArgs[1] ?? 360], line: lineNum, text: trimmed });
            break;
          case 'dot':
            commands.push({ id: cmdId++, type: 'dot', args: [rawArgs[0] ?? 20, rawArgs[1]], line: lineNum, text: trimmed });
            break;
          case 'stamp':
            commands.push({ id: cmdId++, type: 'stamp', args: [], line: lineNum, text: trimmed });
            break;
          case 'penup':
          case 'up':
            commands.push({ id: cmdId++, type: 'penup', args: [], line: lineNum, text: trimmed });
            break;
          case 'pendown':
          case 'down':
            commands.push({ id: cmdId++, type: 'pendown', args: [], line: lineNum, text: trimmed });
            break;
          case 'pensize':
          case 'width':
            commands.push({ id: cmdId++, type: 'pensize', args: [rawArgs[0] ?? 2], line: lineNum, text: trimmed });
            break;
          case 'color':
            commands.push({ id: cmdId++, type: 'color', args: rawArgs, line: lineNum, text: trimmed });
            break;
          case 'pencolor':
            commands.push({ id: cmdId++, type: 'pencolor', args: [rawArgs[0]], line: lineNum, text: trimmed });
            break;
          case 'fillcolor':
            commands.push({ id: cmdId++, type: 'fillcolor', args: [rawArgs[0]], line: lineNum, text: trimmed });
            break;
          case 'begin_fill':
            commands.push({ id: cmdId++, type: 'begin_fill', args: [], line: lineNum, text: trimmed });
            break;
          case 'end_fill':
            commands.push({ id: cmdId++, type: 'end_fill', args: [], line: lineNum, text: trimmed });
            break;
          case 'speed':
            commands.push({ id: cmdId++, type: 'speed', args: [rawArgs[0] ?? 5], line: lineNum, text: trimmed });
            break;
          case 'shape':
            commands.push({ id: cmdId++, type: 'shape', args: [rawArgs[0] ?? 'turtle'], line: lineNum, text: trimmed });
            break;
          case 'clear':
            commands.push({ id: cmdId++, type: 'clear', args: [], line: lineNum, text: trimmed });
            break;
          case 'reset':
            commands.push({ id: cmdId++, type: 'reset', args: [], line: lineNum, text: trimmed });
            break;
        }
      }
    };

    parseBlock(0);
    return commands;
  }

  // Starts execution with animations
  public runCode(code: string) {
    this.resetState();
    this.commandQueue = this.parsePythonCode(code);
    this.currentCommandIndex = 0;
    this.isRunning = true;
    this.isPaused = false;

    sounds.playStart();

    if (this.speedMultiplier >= 900) {
      // Instant execution mode
      while (this.currentCommandIndex < this.commandQueue.length) {
        this.executeCommand(this.commandQueue[this.currentCommandIndex]);
        this.currentCommandIndex++;
      }
      this.isRunning = false;
      this.render();
      sounds.playFanfare();
      if (this.onComplete) this.onComplete();
      return;
    }

    this.tick();
  }

  public stepNext(): boolean {
    if (this.currentCommandIndex >= this.commandQueue.length) {
      this.isRunning = false;
      if (this.onComplete) this.onComplete();
      return false;
    }

    const cmd = this.commandQueue[this.currentCommandIndex];
    this.executeCommand(cmd);
    this.currentCommandIndex++;

    if (this.onStepChange) {
      this.onStepChange(cmd, { ...this.state });
    }

    this.render();

    if (this.currentCommandIndex >= this.commandQueue.length) {
      this.isRunning = false;
      sounds.playFanfare();
      if (this.onComplete) this.onComplete();
      return false;
    }

    return true;
  }

  public pause() {
    this.isPaused = true;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  public resume() {
    if (this.isPaused && this.isRunning) {
      this.isPaused = false;
      this.tick();
    }
  }

  public stop() {
    this.isPaused = false;
    this.isRunning = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  private tick = () => {
    if (!this.isRunning || this.isPaused) return;

    if (this.currentCommandIndex >= this.commandQueue.length) {
      this.isRunning = false;
      sounds.playFanfare();
      if (this.onComplete) this.onComplete();
      this.render();
      return;
    }

    // Step commands per tick based on speed multiplier
    const stepsThisTick = Math.max(1, Math.floor(this.speedMultiplier));
    for (let s = 0; s < stepsThisTick && this.currentCommandIndex < this.commandQueue.length; s++) {
      const cmd = this.commandQueue[this.currentCommandIndex];
      this.executeCommand(cmd);
      this.currentCommandIndex++;

      if (this.onStepChange) {
        this.onStepChange(cmd, { ...this.state });
      }
    }

    this.render();

    // Delay between animation frames
    let delay = 1000 / (60 * (this.speedMultiplier || 1));
    if (this.speedMultiplier < 1) {
      delay = 400 * (1 / this.speedMultiplier);
    }

    setTimeout(() => {
      this.animationFrameId = requestAnimationFrame(this.tick);
    }, Math.min(delay, 200));
  };

  private executeCommand(cmd: TurtleCommand) {
    switch (cmd.type) {
      case 'forward': {
        const dist = Number(cmd.args[0]);
        const rad = (this.state.heading * Math.PI) / 180;
        const newX = this.state.x + dist * Math.cos(rad);
        const newY = this.state.y + dist * Math.sin(rad);

        if (this.state.isPenDown) {
          this.segments.push({
            startX: this.state.x,
            startY: this.state.y,
            endX: newX,
            endY: newY,
            color: this.state.penColor,
            width: this.state.penSize
          });
          sounds.playPenTick();
        }

        if (this.state.isFilling) {
          this.currentFillPoints.push({ x: newX, y: newY });
        }

        this.state.x = newX;
        this.state.y = newY;
        break;
      }

      case 'backward': {
        const dist = Number(cmd.args[0]);
        const rad = (this.state.heading * Math.PI) / 180;
        const newX = this.state.x - dist * Math.cos(rad);
        const newY = this.state.y - dist * Math.sin(rad);

        if (this.state.isPenDown) {
          this.segments.push({
            startX: this.state.x,
            startY: this.state.y,
            endX: newX,
            endY: newY,
            color: this.state.penColor,
            width: this.state.penSize
          });
          sounds.playPenTick();
        }

        if (this.state.isFilling) {
          this.currentFillPoints.push({ x: newX, y: newY });
        }

        this.state.x = newX;
        this.state.y = newY;
        break;
      }

      case 'left': {
        const angle = Number(cmd.args[0]);
        this.state.heading = (this.state.heading + angle) % 360;
        sounds.playTurn();
        break;
      }

      case 'right': {
        const angle = Number(cmd.args[0]);
        this.state.heading = (this.state.heading - angle + 360) % 360;
        sounds.playTurn();
        break;
      }

      case 'goto': {
        const targetX = Number(cmd.args[0]);
        const targetY = Number(cmd.args[1]);

        if (this.state.isPenDown) {
          this.segments.push({
            startX: this.state.x,
            startY: this.state.y,
            endX: targetX,
            endY: targetY,
            color: this.state.penColor,
            width: this.state.penSize
          });
        }

        if (this.state.isFilling) {
          this.currentFillPoints.push({ x: targetX, y: targetY });
        }

        this.state.x = targetX;
        this.state.y = targetY;
        break;
      }

      case 'circle': {
        const radius = Number(cmd.args[0]);
        const extent = Number(cmd.args[1] || 360);
        const steps = Math.max(12, Math.floor(Math.abs(extent) / 6));
        const stepAngle = extent / steps;
        const stepDist = (2 * Math.PI * radius * (Math.abs(extent) / 360)) / steps;

        for (let i = 0; i < steps; i++) {
          this.state.heading = (this.state.heading + stepAngle / 2) % 360;
          const rad = (this.state.heading * Math.PI) / 180;
          const newX = this.state.x + stepDist * Math.cos(rad);
          const newY = this.state.y + stepDist * Math.sin(rad);

          if (this.state.isPenDown) {
            this.segments.push({
              startX: this.state.x,
              startY: this.state.y,
              endX: newX,
              endY: newY,
              color: this.state.penColor,
              width: this.state.penSize
            });
          }

          if (this.state.isFilling) {
            this.currentFillPoints.push({ x: newX, y: newY });
          }

          this.state.x = newX;
          this.state.y = newY;
          this.state.heading = (this.state.heading + stepAngle / 2) % 360;
        }
        sounds.playPenTick();
        break;
      }

      case 'dot': {
        const dotSize = Number(cmd.args[0] || 20);
        const color = cmd.args[1] || this.state.penColor;
        this.stamps.push({
          x: this.state.x,
          y: this.state.y,
          heading: 0,
          color,
          shape: 'circle'
        });
        // Stamp dot with dotSize
        if (this.ctx && this.canvas) {
          const originX = this.canvas.width / 2;
          const originY = this.canvas.height / 2;
          this.ctx.save();
          this.ctx.fillStyle = color;
          this.ctx.beginPath();
          this.ctx.arc(originX + this.state.x, originY - this.state.y, dotSize / 2, 0, Math.PI * 2);
          this.ctx.fill();
          this.ctx.restore();
        }
        break;
      }

      case 'stamp': {
        this.stamps.push({
          x: this.state.x,
          y: this.state.y,
          heading: this.state.heading,
          color: this.state.penColor,
          shape: this.currentShape
        });
        break;
      }

      case 'penup':
        this.state.isPenDown = false;
        break;

      case 'pendown':
        this.state.isPenDown = true;
        break;

      case 'pensize':
        this.state.penSize = Math.max(1, Number(cmd.args[0]));
        break;

      case 'color':
        if (cmd.args.length === 1) {
          this.state.penColor = String(cmd.args[0]);
          this.state.fillColor = String(cmd.args[0]);
        } else if (cmd.args.length >= 2) {
          this.state.penColor = String(cmd.args[0]);
          this.state.fillColor = String(cmd.args[1]);
        }
        break;

      case 'pencolor':
        this.state.penColor = String(cmd.args[0]);
        break;

      case 'fillcolor':
        this.state.fillColor = String(cmd.args[0]);
        break;

      case 'begin_fill':
        this.state.isFilling = true;
        this.currentFillPoints = [{ x: this.state.x, y: this.state.y }];
        break;

      case 'end_fill':
        if (this.state.isFilling && this.currentFillPoints.length > 2) {
          this.filledPolygons.push({
            points: [...this.currentFillPoints],
            color: this.state.fillColor
          });
        }
        this.state.isFilling = false;
        this.currentFillPoints = [];
        break;

      case 'bgcolor':
        this.bgColor = String(cmd.args[0]);
        break;

      case 'shape':
        if (['turtle', 'arrow', 'rocket', 'wand', 'robot'].includes(cmd.args[0])) {
          this.currentShape = cmd.args[0] as TurtleShape;
        }
        break;

      case 'clear':
        this.segments = [];
        this.filledPolygons = [];
        this.stamps = [];
        break;

      case 'reset':
        this.resetState();
        break;

      case 'print':
        if (this.onPrint) {
          this.onPrint(cmd.args[0]);
        }
        break;
    }
  }

  // Draws coordinate grid, drawings, and turtle avatar onto the canvas
  public render() {
    if (!this.canvas || !this.ctx) return;
    const ctx = this.ctx;
    const width = this.canvas.width;
    const height = this.canvas.height;
    const originX = width / 2;
    const originY = height / 2;

    // 1. Clear background
    ctx.fillStyle = this.bgColor;
    ctx.fillRect(0, 0, width, height);

    // 2. Cartesian Coordinate Grid Paper (Optional, helpful for STEM students)
    if (this.showGrid) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1;
      const step = 40;

      // Vertical lines
      for (let x = 0; x <= width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      // Horizontal lines
      for (let y = 0; y <= height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // X and Y primary axes
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, originY);
      ctx.lineTo(width, originY);
      ctx.moveTo(originX, 0);
      ctx.lineTo(originX, height);
      ctx.stroke();

      // Axis labels
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.fillText('(0, 0)', originX + 5, originY - 5);
      ctx.fillText('X+', width - 25, originY - 5);
      ctx.fillText('Y+', originX + 5, 20);
      ctx.restore();
    }

    // 3. Draw Filled Polygons
    this.filledPolygons.forEach(poly => {
      if (poly.points.length < 3) return;
      ctx.save();
      ctx.fillStyle = poly.color;
      ctx.beginPath();
      poly.points.forEach((pt, idx) => {
        const cx = originX + pt.x;
        const cy = originY - pt.y; // Invert Y for Cartesian system
        if (idx === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      });
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    // 4. Draw Lines & Strokes
    this.segments.forEach(seg => {
      ctx.save();
      ctx.strokeStyle = seg.color;
      ctx.lineWidth = seg.width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(originX + seg.startX, originY - seg.startY);
      ctx.lineTo(originX + seg.endX, originY - seg.endY);
      ctx.stroke();
      ctx.restore();
    });

    // 5. Draw Stamps & Dots
    this.stamps.forEach(stamp => {
      ctx.save();
      ctx.translate(originX + stamp.x, originY - stamp.y);
      ctx.rotate((-stamp.heading * Math.PI) / 180);
      this.drawTurtleAvatar(ctx, stamp.shape, stamp.color, 16);
      ctx.restore();
    });

    // 6. Draw Current Active Turtle Avatar
    if (this.state.visible) {
      ctx.save();
      ctx.translate(originX + this.state.x, originY - this.state.y);
      // Invert angle rotation because Canvas Y is downwards while Cartesian is upwards
      ctx.rotate((-this.state.heading * Math.PI) / 180);
      this.drawTurtleAvatar(ctx, this.currentShape, this.state.penColor, 20);
      ctx.restore();
    }
  }

  // Draws responsive vectors for turtle shapes
  private drawTurtleAvatar(ctx: CanvasRenderingContext2D, shape: TurtleShape, color: string, size: number) {
    ctx.save();

    if (shape === 'turtle') {
      // Shell
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.9, size * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Head
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.arc(size * 1.1, 0, size * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Little eyes
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(size * 1.2, -size * 0.12, 2, 0, Math.PI * 2);
      ctx.arc(size * 1.2, size * 0.12, 2, 0, Math.PI * 2);
      ctx.fill();

      // Flippers
      ctx.fillStyle = '#4ade80';
      // Front flippers
      ctx.beginPath();
      ctx.ellipse(size * 0.5, -size * 0.8, size * 0.4, size * 0.2, Math.PI / 4, 0, Math.PI * 2);
      ctx.ellipse(size * 0.5, size * 0.8, size * 0.4, size * 0.2, -Math.PI / 4, 0, Math.PI * 2);
      // Back flippers
      ctx.ellipse(-size * 0.5, -size * 0.7, size * 0.3, size * 0.15, -Math.PI / 4, 0, Math.PI * 2);
      ctx.ellipse(-size * 0.5, size * 0.7, size * 0.3, size * 0.15, Math.PI / 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (shape === 'rocket') {
      // Rocket fuselage
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.moveTo(size * 1.2, 0);
      ctx.lineTo(-size * 0.8, -size * 0.5);
      ctx.lineTo(-size * 0.5, 0);
      ctx.lineTo(-size * 0.8, size * 0.5);
      ctx.closePath();
      ctx.fill();
      // Cockpit window
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.25, 0, Math.PI * 2);
      ctx.fill();
    } else if (shape === 'wand') {
      // Magic Wand
      ctx.fillStyle = '#a855f7';
      ctx.fillRect(-size * 0.8, -3, size * 1.6, 6);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(size * 0.8, 0, size * 0.35, 0, Math.PI * 2);
      ctx.fill();
    } else if (shape === 'robot') {
      // Robot head
      ctx.fillStyle = '#64748b';
      ctx.fillRect(-size * 0.6, -size * 0.6, size * 1.2, size * 1.2);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(size * 0.1, -size * 0.3, 4, 4);
      ctx.fillRect(size * 0.1, size * 0.1, 4, 4);
    } else if (shape === 'circle') {
      ctx.fillStyle = color || '#38bdf8';
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Classic sleek arrow
      ctx.fillStyle = color || '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(size * 1.2, 0);
      ctx.lineTo(-size * 0.7, -size * 0.6);
      ctx.lineTo(-size * 0.3, 0);
      ctx.lineTo(-size * 0.7, size * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    ctx.restore();
  }

  // Snapshot download
  public exportPNG(): string | null {
    if (!this.canvas) return null;
    return this.canvas.toDataURL('image/png');
  }

  public getState(): TurtleState {
    return { ...this.state };
  }

  public getQueueLength(): number {
    return this.commandQueue.length;
  }

  public getCurrentIndex(): number {
    return this.currentCommandIndex;
  }
}

export const turtleEngine = new CustomTurtleEngine();
