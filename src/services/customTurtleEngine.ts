import type { TurtleCommand, TurtleShape, TurtleState, StampItem } from '../types/turtle';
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

interface TextItem {
  x: number;
  y: number;
  text: string;
  color: string;
  font?: string;
  align?: CanvasTextAlign;
}

const STANDARD_COLORS = new Set([
  'red', 'green', 'blue', 'yellow', 'orange', 'purple', 'pink',
  'cyan', 'magenta', 'black', 'white', 'gray', 'grey', 'lime',
  'gold', 'brown', 'navy', 'teal', 'violet', 'indigo', 'turquoise',
  'silver', 'coral', 'maroon', 'olive', 'aquamarine', 'crimson',
  'darkblue', 'darkgreen', 'darkred', 'lightblue', 'lightgreen',
  'hotpink', 'deepskyblue', 'chartreuse', 'salmon', 'chocolate',
  'khaki', 'plum', 'orchid', 'tan', 'beige', 'wheat'
]);

function isNamedColor(str: string): boolean {
  return STANDARD_COLORS.has(str.toLowerCase());
}

// Safely strip Python comments (#) only when not inside quotes or string literals
function stripPythonComment(line: string): string {
  let inSingleQuote = false;
  let inDoubleQuote = false;
  let escape = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (escape) {
      escape = false;
      continue;
    }

    if (char === '\\') {
      escape = true;
      continue;
    }

    if (char === "'" && !inDoubleQuote) {
      inSingleQuote = !inSingleQuote;
    } else if (char === '"' && !inSingleQuote) {
      inDoubleQuote = !inDoubleQuote;
    } else if (char === '#' && !inSingleQuote && !inDoubleQuote) {
      return line.slice(0, i);
    }
  }

  return line;
}

function cleanPythonLine(rawLine: string): string {
  return stripPythonComment(rawLine).replace(/;+\s*$/, '').trim();
}

function splitArguments(argsStr: string): string[] {
  const result: string[] = [];
  let current = '';
  let inSingleQuote = false;
  let inDoubleQuote = false;
  let depth = 0;

  for (let i = 0; i < argsStr.length; i++) {
    const char = argsStr[i];

    if (char === "'" && !inDoubleQuote) {
      inSingleQuote = !inSingleQuote;
    } else if (char === '"' && !inSingleQuote) {
      inDoubleQuote = !inDoubleQuote;
    } else if (!inSingleQuote && !inDoubleQuote) {
      if (char === '(' || char === '[' || char === '{') depth++;
      else if (char === ')' || char === ']' || char === '}') depth--;
      else if (char === ',' && depth === 0) {
        result.push(current.trim());
        current = '';
        continue;
      }
    }
    current += char;
  }
  if (current.trim().length > 0) {
    result.push(current.trim());
  }
  return result;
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
  private textItems: TextItem[] = [];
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
    this.stop();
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
    this.textItems = [];
    this.commandQueue = [];
    this.currentCommandIndex = 0;
    this.isPaused = false;
    this.isRunning = false;
    this.bgColor = '#0f172a';
  }

  // Parses Python turtle code into an executable command queue with strict syntax checks
  public parsePythonCode(code: string): TurtleCommand[] {
    const commands: TurtleCommand[] = [];
    const lines = code.split('\n');

    let cmdId = 0;
    const variables: Record<string, any> = {};
    let hasImport = false;
    let fromImportAll = false;
    const turtleVarNames = new Set<string>(['turtle']);
    const screenVarNames = new Set<string>(['screen', 'wn', 'scr']);
    const MAX_WHILE_ITERATIONS = 1000;
    const MAX_TOTAL_COMMANDS = 10000;

    const getVar = (name: string, context: Record<string, any>): any => {
      if (Object.prototype.hasOwnProperty.call(context, name)) return context[name];
      if (Object.prototype.hasOwnProperty.call(variables, name)) return variables[name];
      return undefined;
    };

    // Helper to evaluate simple expressions like (i * 3 + 5), colors[i % 6], True/False, etc.
    const evalExpr = (expr: string, context: Record<string, any>): any => {
      const trimmed = expr.trim();
      if (!trimmed) return 0;

      // Python booleans
      if (trimmed === 'True') return true;
      if (trimmed === 'False') return false;

      // String literal
      if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
        return trimmed.slice(1, -1);
      }

      // Check context variable
      if (Object.prototype.hasOwnProperty.call(context, trimmed)) {
        return context[trimmed];
      }

      // Check program variable
      if (Object.prototype.hasOwnProperty.call(variables, trimmed)) {
        return variables[trimmed];
      }

      // Standard CSS/Python color names without quotes (e.g. dot(105, yellow) or color(red))
      if (STANDARD_COLORS.has(trimmed.toLowerCase())) {
        return trimmed.toLowerCase();
      }

      // Array indexing: e.g. colors[i % 6]
      const arrayIndexMatch = trimmed.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\[(.+)\]$/);
      if (arrayIndexMatch) {
        const arrName = arrayIndexMatch[1];
        const idxExpr = arrayIndexMatch[2];
        const arr = getVar(arrName, context);
        if (Array.isArray(arr)) {
          const idx = Number(evalExpr(idxExpr, context));
          return arr[((idx % arr.length) + arr.length) % arr.length];
        }
      }

      // Number
      const num = Number(trimmed);
      if (!isNaN(num)) return num;

      // Safe arithmetic & comparison evaluation for loops and conditions
      try {
        let sanitized = trimmed
          .replace(/\bTrue\b/g, 'true')
          .replace(/\bFalse\b/g, 'false')
          .replace(/\band\b/g, '&&')
          .replace(/\bor\b/g, '||')
          .replace(/\bnot\s+/g, '!')
          .replace(/\/\//g, '/');

        const merged = { ...variables, ...context };
        for (const [k, v] of Object.entries(merged)) {
          if (typeof v === 'number' || typeof v === 'boolean') {
            const regex = new RegExp(`\\b${k}\\b`, 'g');
            sanitized = sanitized.replace(regex, String(v));
          }
        }
        const strippedBooleans = sanitized.replace(/\b(?:true|false)\b/g, '');
        if (/^[0-9+\-*/%().<>=!&|\s]+$/.test(strippedBooleans) && strippedBooleans.trim().length >= 0) {
          // eslint-disable-next-line no-eval
          return Function(`'use strict'; return (${sanitized})`)();
        }
      } catch {
        // fallback
      }

      return trimmed;
    };

    // Helper to evaluate a Python boolean condition (for while / if)
    const evalCondition = (condStr: string, context: Record<string, any>): boolean => {
      const result = evalExpr(condStr, context);
      return Boolean(result);
    };

    // Recursive helper to find the end line index of an indented block
    const findBlockEnd = (startIdx: number, headerIndent: number): number => {
      let endIdx = startIdx;
      while (endIdx < lines.length) {
        const bodyRaw = lines[endIdx];
        const bodyClean = cleanPythonLine(bodyRaw);
        if (!bodyClean) {
          endIdx++;
          continue;
        }
        const bodyIndent = bodyRaw.search(/\S/);
        if (bodyIndent <= headerIndent) {
          break;
        }
        endIdx++;
      }
      return endIdx;
    };

    // Recursive line parser supporting for/while loops, nested blocks, and variable updates
    const parseBlock = (
      lineIdx: number,
      endIdx: number = lines.length,
      parentContext: Record<string, any> = {}
    ): number => {
      let i = lineIdx;
      while (i < endIdx) {
        if (commands.length >= MAX_TOTAL_COMMANDS) {
          break;
        }

        const rawLine = lines[i];
        const lineNum = i + 1;
        // Strip comments and trailing semicolons safely
        const clean = cleanPythonLine(rawLine);
        const currentIndent = rawLine.search(/\S/);

        if (!clean) {
          i++;
          continue;
        }

        // 1. Check Python imports
        if (
          clean.startsWith('import turtle') ||
          clean.startsWith('from turtle import') ||
          clean.startsWith('import turtle as')
        ) {
          hasImport = true;
          if (clean.includes('from turtle import *')) {
            fromImportAll = true;
          }
          const asMatch = clean.match(/import turtle as\s+([a-zA-Z_][a-zA-Z0-9_]*)/);
          if (asMatch) {
            turtleVarNames.add(asMatch[1]);
          }
          i++;
          continue;
        }

        // 2. Strict Python check: if user typed bare "turtle" instead of "import turtle"
        if (clean === 'turtle') {
          if (!hasImport) {
            throw new Error(`NameError on line ${lineNum}: name 'turtle' is not defined. Did you mean 'import turtle'?`);
          }
          i++;
          continue;
        }

        // 2.5 Screen instantiation: screen = turtle.Screen()
        const screenInitMatch = clean.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*(?:turtle\.)?Screen\s*\(\)$/);
        if (screenInitMatch) {
          if (!hasImport) {
            throw new Error(`NameError on line ${lineNum}: name 'turtle' is not defined. You must 'import turtle' first!`);
          }
          screenVarNames.add(screenInitMatch[1]);
          variables[screenInitMatch[1]] = true;
          i++;
          continue;
        }

        // 3. Turtle instantiation: t = turtle.Turtle() or t = turtle.Pen()
        const turtleInitMatch = clean.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*(?:turtle\.)?(?:Turtle|Pen)\s*\(\)$/);
        if (turtleInitMatch) {
          if (!hasImport) {
            throw new Error(`NameError on line ${lineNum}: name 'turtle' is not defined. You must 'import turtle' first!`);
          }
          turtleVarNames.add(turtleInitMatch[1]);
          variables[turtleInitMatch[1]] = true;
          i++;
          continue;
        }

        // 4. Color list assignment: colors = ["#ff0055", "#00f0ff", ...]
        const listMatch = clean.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*\[(.*)\]$/);
        if (listMatch) {
          const varName = listMatch[1];
          const elements = listMatch[2].split(',').map(s => {
            const item = s.trim();
            if ((item.startsWith('"') && item.endsWith('"')) || (item.startsWith("'") && item.endsWith("'"))) {
              return item.slice(1, -1);
            }
            return item;
          });
          variables[varName] = elements;
          i++;
          continue;
        }

        // 4.5 Compound assignment: count -= 1, count += 2, size *= 1.5, etc.
        const augAssignMatch = clean.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*(\+=|-=|\*=|\/=|\/\/=|%=)\s*(.+)$/);
        if (augAssignMatch) {
          const varName = augAssignMatch[1];
          const op = augAssignMatch[2];
          const currentVal = Number(getVar(varName, parentContext) ?? 0);
          const rhsVal = Number(evalExpr(augAssignMatch[3], parentContext));
          let nextVal = currentVal;
          if (op === '+=') nextVal = currentVal + rhsVal;
          else if (op === '-=') nextVal = currentVal - rhsVal;
          else if (op === '*=') nextVal = currentVal * rhsVal;
          else if (op === '/=') nextVal = rhsVal !== 0 ? currentVal / rhsVal : currentVal;
          else if (op === '//=') nextVal = rhsVal !== 0 ? Math.floor(currentVal / rhsVal) : currentVal;
          else if (op === '%=') nextVal = rhsVal !== 0 ? currentVal % rhsVal : currentVal;
          variables[varName] = nextVal;
          if (Object.prototype.hasOwnProperty.call(parentContext, varName)) {
            parentContext[varName] = nextVal;
          }
          i++;
          continue;
        }

        // 5. Variable assignment: size = 100 or count = count - 1
        const varMatch = clean.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*(?!=)(.+)$/);
        if (
          varMatch &&
          !clean.startsWith('for ') &&
          !clean.startsWith('while ') &&
          !clean.startsWith('if ') &&
          !clean.startsWith('def ')
        ) {
          const varName = varMatch[1];
          const val = evalExpr(varMatch[2], parentContext);
          variables[varName] = val;
          if (Object.prototype.hasOwnProperty.call(parentContext, varName)) {
            parentContext[varName] = val;
          }
          i++;
          continue;
        }

        // 5.5 If statement parsing (simple support inside loops/scripts)
        const ifMatch = clean.match(/^if\s+(.+):\s*$/);
        if (ifMatch) {
          const condResult = evalCondition(ifMatch[1], parentContext);
          const bodyLinesStart = i + 1;
          const bodyLinesEnd = findBlockEnd(bodyLinesStart, currentIndent);
          if (condResult) {
            parseBlock(bodyLinesStart, bodyLinesEnd, parentContext);
          }
          i = bodyLinesEnd;
          continue;
        }

        // 6. While loop parsing: while count > 0:
        const whileMatch = clean.match(/^while\s+(.+):\s*$/);
        if (whileMatch) {
          const condExpr = whileMatch[1];
          const bodyLinesStart = i + 1;
          const bodyLinesEnd = findBlockEnd(bodyLinesStart, currentIndent);

          let iterations = 0;
          while (evalCondition(condExpr, parentContext)) {
            if (iterations >= MAX_WHILE_ITERATIONS) {
              throw new Error(
                `InfiniteLoopError on line ${lineNum}: while loop exceeded ${MAX_WHILE_ITERATIONS} iterations. Make sure your loop variable changes so the condition becomes False!`
              );
            }
            if (commands.length >= MAX_TOTAL_COMMANDS) {
              break;
            }
            parseBlock(bodyLinesStart, bodyLinesEnd, parentContext);
            iterations++;
          }

          i = bodyLinesEnd;
          continue;
        }

        // 7. For loop parsing: for i in range(4): or for _ in range(36):
        const forMatch = clean.match(/^for\s+([a-zA-Z_][a-zA-Z0-9_]*)\s+in\s+range\s*\(([^)]+)\)\s*:$/);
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

          if (step === 0) {
            throw new Error(`ValueError on line ${lineNum}: range() arg 3 must not be zero.`);
          }
          if (step > 0) {
            end = Math.min(end, start + 500);
          } else {
            end = Math.max(end, start - 500);
          }

          // Find loop body lines
          const bodyLinesStart = i + 1;
          const bodyLinesEnd = findBlockEnd(bodyLinesStart, currentIndent);

          // Execute iterations into commands (supports nested loops & assignments!)
          for (let val = start; step > 0 ? val < end : val > end; val += step) {
            if (commands.length >= MAX_TOTAL_COMMANDS) break;
            const iterContext = { ...parentContext, [loopVar]: val };
            parseBlock(bodyLinesStart, bodyLinesEnd, iterContext);
          }

          i = bodyLinesEnd;
          continue;
        }

        // 8. Standard commands
        parseSingleLine(rawLine, lineNum, parentContext);
        i++;
      }
      return i;
    };

    const parseSingleLine = (rawLine: string, lineNum: number, context: Record<string, any>) => {
      // Strip comments and trailing semicolons safely
      const clean = cleanPythonLine(rawLine);
      if (!clean) return;

      // print(...) or print (...)
      const printMatch = clean.match(/^print\s*\((.*)\)$/);
      if (printMatch) {
        const args = printMatch[1].trim()
          ? splitArguments(printMatch[1]).map(a => String(evalExpr(a, context)))
          : [''];
        commands.push({
          id: cmdId++,
          type: 'print',
          args: [args.join(' ')],
          line: lineNum,
          text: rawLine.trim()
        });
        return;
      }

      // turtle.bgcolor(...) or turtle.Screen().bgcolor(...) or screen.bgcolor(...)
      const bgMatch = clean.match(/^(?:([a-zA-Z_][a-zA-Z0-9_]*)|turtle\.Screen\s*\(\)|Screen\s*\(\))\.bgcolor\s*\((.*)\)$/);
      if (bgMatch && (!bgMatch[1] || bgMatch[1] === 'turtle' || screenVarNames.has(bgMatch[1]))) {
        if (!hasImport) {
          throw new Error(`NameError on line ${lineNum}: name 'turtle' is not defined. You must 'import turtle' first!`);
        }
        const color = evalExpr(bgMatch[2], context);
        commands.push({
          id: cmdId++,
          type: 'bgcolor',
          args: [color],
          line: lineNum,
          text: rawLine.trim()
        });
        return;
      }

      // Check turtle command patterns (allow optional whitespace before '('):
      // Object style: t.forward(100), turtle.forward (100), my_turtle.right(120)
      // Functional style: forward(100), hideturtle(), speed(10)
      const cmdRegex = /^(?:([a-zA-Z_][a-zA-Z0-9_]*)\.)?([a-zA-Z_][a-zA-Z0-9_]*)(?:\s*\((.*)\))?$/;
      const match = clean.match(cmdRegex);

      if (match) {
        const target = match[1]; // e.g. "t", "turtle", or undefined
        const method = match[2]; // e.g. "forward", "hideturtle", "speed"
        const rawArgsStr = match[3] ?? '';
        const rawArgs = rawArgsStr.length > 0 ? splitArguments(rawArgsStr).map(s => evalExpr(s, context)) : [];

        // Validate target scoping
        if (target) {
          if (!hasImport) {
            throw new Error(`NameError on line ${lineNum}: name '${target}' is not defined. You must 'import turtle' first!`);
          }
          if (target !== 'turtle' && !turtleVarNames.has(target)) {
            throw new Error(`NameError on line ${lineNum}: name '${target}' is not defined. Did you forget to create the turtle with '${target} = turtle.Turtle()'?`);
          }
        }

        switch (method) {
          case 'forward':
          case 'fd':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'forward' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'forward', args: [rawArgs[0] ?? 100], line: lineNum, text: rawLine.trim() });
            return;

          case 'backward':
          case 'bk':
          case 'back':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'backward' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'backward', args: [rawArgs[0] ?? 100], line: lineNum, text: rawLine.trim() });
            return;

          case 'left':
          case 'lt':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'left' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'left', args: [rawArgs[0] ?? 90], line: lineNum, text: rawLine.trim() });
            return;

          case 'right':
          case 'rt':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'right' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'right', args: [rawArgs[0] ?? 90], line: lineNum, text: rawLine.trim() });
            return;

          case 'goto':
          case 'setpos':
          case 'setposition':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'goto' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'goto', args: [rawArgs[0] ?? 0, rawArgs[1] ?? 0], line: lineNum, text: rawLine.trim() });
            return;

          case 'setx':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'setx' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'setx', args: [rawArgs[0] ?? 0], line: lineNum, text: rawLine.trim() });
            return;

          case 'sety':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'sety' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'sety', args: [rawArgs[0] ?? 0], line: lineNum, text: rawLine.trim() });
            return;

          case 'setheading':
          case 'seth':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'setheading' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'setheading', args: [rawArgs[0] ?? 0], line: lineNum, text: rawLine.trim() });
            return;

          case 'home':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'home' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'home', args: [], line: lineNum, text: rawLine.trim() });
            return;

          case 'circle':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'circle' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'circle', args: [rawArgs[0] ?? 50, rawArgs[1] ?? 360], line: lineNum, text: rawLine.trim() });
            return;

          case 'dot':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'dot' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'dot', args: rawArgs, line: lineNum, text: rawLine.trim() });
            return;

          case 'stamp':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'stamp' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'stamp', args: [], line: lineNum, text: rawLine.trim() });
            return;

          case 'write':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'write' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'write', args: rawArgs, line: lineNum, text: rawLine.trim() });
            return;

          case 'penup':
          case 'up':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'penup' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'penup', args: [], line: lineNum, text: rawLine.trim() });
            return;

          case 'pendown':
          case 'down':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'pendown' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'pendown', args: [], line: lineNum, text: rawLine.trim() });
            return;

          case 'pensize':
          case 'width':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'pensize' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'pensize', args: [rawArgs[0] ?? 2], line: lineNum, text: rawLine.trim() });
            return;

          case 'color':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'color' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'color', args: rawArgs, line: lineNum, text: rawLine.trim() });
            return;

          case 'pencolor':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'pencolor' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'pencolor', args: [rawArgs[0]], line: lineNum, text: rawLine.trim() });
            return;

          case 'fillcolor':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'fillcolor' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'fillcolor', args: [rawArgs[0]], line: lineNum, text: rawLine.trim() });
            return;

          case 'begin_fill':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'begin_fill' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'begin_fill', args: [], line: lineNum, text: rawLine.trim() });
            return;

          case 'end_fill':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'end_fill' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'end_fill', args: [], line: lineNum, text: rawLine.trim() });
            return;

          case 'speed':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'speed' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'speed', args: [rawArgs[0] ?? 5], line: lineNum, text: rawLine.trim() });
            return;

          case 'shape':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'shape' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'shape', args: [rawArgs[0] ?? 'turtle'], line: lineNum, text: rawLine.trim() });
            return;

          case 'hideturtle':
          case 'ht':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'hideturtle' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'hideturtle', args: [], line: lineNum, text: rawLine.trim() });
            return;

          case 'showturtle':
          case 'st':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'showturtle' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'showturtle', args: [], line: lineNum, text: rawLine.trim() });
            return;

          case 'clear':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'clear' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'clear', args: [], line: lineNum, text: rawLine.trim() });
            return;

          case 'reset':
            if (!hasImport && !fromImportAll) throw new Error(`NameError on line ${lineNum}: name 'reset' is not defined. Did you forget 'import turtle'?`);
            commands.push({ id: cmdId++, type: 'reset', args: [], line: lineNum, text: rawLine.trim() });
            return;

          case 'done':
          case 'mainloop':
            return;
        }
      }

      // If line is neither an assignment, control block, nor recognized command:
      if (!hasImport) {
        throw new Error(`NameError on line ${lineNum}: name '${clean}' is not defined. Did you mean 'import turtle'?`);
      } else {
        if (!variables[clean] && !turtleVarNames.has(clean)) {
          throw new Error(`NameError on line ${lineNum}: name '${clean}' is not defined.`);
        }
        return;
      }
    };

    parseBlock(0);
    return commands;
  }

  // Starts execution with animations
  public runCode(code: string) {
    this.stop();
    this.resetState();
    try {
      this.commandQueue = this.parsePythonCode(code);
    } catch (err) {
      this.isRunning = false;
      this.render();
      throw err;
    }
    this.currentCommandIndex = 0;
    this.isRunning = true;
    this.isPaused = false;

    sounds.playStart();

    // Check if initial command is speed(0) or user slider is instant
    const initialSpeed = this.state.speed;
    if (this.speedMultiplier >= 900 || initialSpeed === 0) {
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

    try {
      // Python Turtle speed handling:
      // In Python turtle, 0 is fastest/instant (no delay).
      // 1 is slowest, 10 is fast.
      const pySpeed = this.state.speed !== undefined ? this.state.speed : 5;

      if (this.speedMultiplier >= 900 || pySpeed === 0) {
        while (this.currentCommandIndex < this.commandQueue.length) {
          this.executeCommand(this.commandQueue[this.currentCommandIndex]);
          this.currentCommandIndex++;
        }
        this.isRunning = false;
        sounds.playFanfare();
        if (this.onComplete) this.onComplete();
        this.render();
        return;
      }

      // Rate factor derived from Python speed (1 to 10)
      let pyFactor = 1.0;
      if (pySpeed <= 1) pyFactor = 0.15;
      else if (pySpeed <= 2) pyFactor = 0.25;
      else if (pySpeed <= 3) pyFactor = 0.45;
      else if (pySpeed <= 4) pyFactor = 0.7;
      else if (pySpeed <= 6) pyFactor = 1.0;
      else if (pySpeed <= 8) pyFactor = 1.8;
      else pyFactor = 3.0;

      const effectiveSpeed = Math.max(0.1, this.speedMultiplier * pyFactor);

      // Number of steps executed per tick based on combined speed
      const stepsThisTick = Math.max(1, Math.floor(effectiveSpeed));
      for (let s = 0; s < stepsThisTick && this.currentCommandIndex < this.commandQueue.length; s++) {
        const cmd = this.commandQueue[this.currentCommandIndex];
        this.executeCommand(cmd);
        this.currentCommandIndex++;

        // If command was speed(0), finish immediately next tick
        if (cmd.type === 'speed' && Number(cmd.args[0]) === 0) {
          break;
        }

        if (this.onStepChange) {
          this.onStepChange(cmd, { ...this.state });
        }
      }

      this.render();

      // Delay between animation frames
      let delay = 1000 / (60 * effectiveSpeed);
      if (effectiveSpeed < 1) {
        delay = 350 * (1 / effectiveSpeed);
      }

      setTimeout(() => {
        this.animationFrameId = requestAnimationFrame(this.tick);
      }, Math.min(Math.max(12, delay), 450));
    } catch (err: any) {
      this.isRunning = false;
      if (this.animationFrameId) {
        cancelAnimationFrame(this.animationFrameId);
        this.animationFrameId = null;
      }
      if (this.onPrint) {
        this.onPrint(`Runtime Error: ${err.message || err}`);
      }
      this.render();
    }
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

      case 'home': {
        const targetX = 0;
        const targetY = 0;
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
        this.state.heading = 0;
        sounds.playTurn();
        break;
      }

      case 'write': {
        const textStr = String(cmd.args[0] ?? '');
        this.textItems.push({
          x: this.state.x,
          y: this.state.y,
          text: textStr,
          color: this.state.penColor,
          font: '14px JetBrains Mono, monospace',
          align: 'left'
        });
        sounds.playPenTick();
        break;
      }

      case 'dot': {
        let dotSize = Math.max(this.state.penSize + 4, this.state.penSize * 2);
        let color = this.state.penColor;

        const arg0 = cmd.args[0];
        const arg1 = cmd.args[1];

        if (arg0 !== undefined && arg0 !== null && arg0 !== '') {
          const num = Number(arg0);
          if (!isNaN(num) && (typeof arg0 !== 'string' || !isNamedColor(arg0))) {
            dotSize = Math.max(1, num);
            if (arg1 !== undefined && arg1 !== null && arg1 !== '') {
              color = String(arg1);
            }
          } else {
            color = String(arg0);
            if (arg1 !== undefined && arg1 !== null && !isNaN(Number(arg1))) {
              dotSize = Math.max(1, Number(arg1));
            }
          }
        }

        this.stamps.push({
          x: this.state.x,
          y: this.state.y,
          heading: 0,
          color,
          shape: 'circle',
          size: dotSize
        });
        sounds.playPenTick();
        break;
      }

      case 'stamp': {
        this.stamps.push({
          x: this.state.x,
          y: this.state.y,
          heading: this.state.heading,
          color: this.state.penColor,
          shape: this.currentShape,
          size: 20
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
        this.state.penSize = Math.max(1, Number(cmd.args[0] ?? 2));
        break;

      case 'color':
        if (cmd.args.length === 1 && cmd.args[0] !== undefined) {
          this.state.penColor = String(cmd.args[0]);
          this.state.fillColor = String(cmd.args[0]);
        } else if (cmd.args.length >= 2) {
          if (cmd.args[0] !== undefined) this.state.penColor = String(cmd.args[0]);
          if (cmd.args[1] !== undefined) this.state.fillColor = String(cmd.args[1]);
        }
        break;

      case 'pencolor':
        if (cmd.args[0] !== undefined) {
          this.state.penColor = String(cmd.args[0]);
        }
        break;

      case 'fillcolor':
        if (cmd.args[0] !== undefined) {
          this.state.fillColor = String(cmd.args[0]);
        }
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

      case 'speed': {
        let sp = cmd.args[0];
        if (typeof sp === 'string') {
          const speedMap: Record<string, number> = {
            fastest: 0,
            fast: 10,
            normal: 6,
            slow: 3,
            slowest: 1
          };
          sp = speedMap[sp.toLowerCase()] ?? Number(sp);
        }
        const speedVal = Number(sp);
        this.state.speed = isNaN(speedVal) ? 5 : Math.max(0, Math.min(10, speedVal));
        break;
      }

      case 'hideturtle':
        this.state.visible = false;
        break;

      case 'showturtle':
        this.state.visible = true;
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
        this.textItems = [];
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
      if (stamp.shape === 'circle') {
        const radius = (stamp.size !== undefined ? stamp.size : 16) / 2;
        ctx.fillStyle = stamp.color || this.state.penColor;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.fill();
      } else {
        this.drawTurtleAvatar(ctx, stamp.shape, stamp.color, stamp.size || 16);
      }
      ctx.restore();
    });

    // 5.5 Draw Text Items (from t.write)
    this.textItems.forEach(item => {
      ctx.save();
      ctx.font = item.font || '14px JetBrains Mono, monospace';
      ctx.fillStyle = item.color || this.state.penColor;
      ctx.textAlign = item.align || 'left';
      ctx.fillText(item.text, originX + item.x, originY - item.y);
      ctx.restore();
    });

    // 6. Draw Current Active Turtle Avatar (if visible)
    if (this.state.visible) {
      ctx.save();
      ctx.translate(originX + this.state.x, originY - this.state.y);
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
