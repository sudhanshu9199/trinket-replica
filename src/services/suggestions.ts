import type * as Monaco from 'monaco-editor';
import type { NextSuggestion, SyntaxDiagnostic } from '../types/turtle';

// Turtle methods and their school-friendly documentation
export interface TurtleDoc {
  name: string;
  signature: string;
  snippet: string;
  description: string;
  example: string;
  category: 'Movement' | 'Turning' | 'Color & Pen' | 'Fills' | 'Shapes' | 'Control';
}

export const TURTLE_DOCS: TurtleDoc[] = [
  {
    name: 'forward',
    signature: 'forward(distance)',
    snippet: 'forward(${1:100})',
    description: 'Moves the turtle forward in the direction it is facing.',
    example: 't.forward(100)',
    category: 'Movement'
  },
  {
    name: 'backward',
    signature: 'backward(distance)',
    snippet: 'backward(${1:100})',
    description: 'Moves the turtle backward without changing its heading.',
    example: 't.backward(50)',
    category: 'Movement'
  },
  {
    name: 'right',
    signature: 'right(angle)',
    snippet: 'right(${1:90})',
    description: 'Turns the turtle clockwise by the given angle in degrees.',
    example: 't.right(90) # Turn right 90 degrees',
    category: 'Turning'
  },
  {
    name: 'left',
    signature: 'left(angle)',
    snippet: 'left(${1:90})',
    description: 'Turns the turtle counter-clockwise by the given angle in degrees.',
    example: 't.left(90) # Turn left 90 degrees',
    category: 'Turning'
  },
  {
    name: 'circle',
    signature: 'circle(radius, extent=None)',
    snippet: 'circle(${1:50})',
    description: 'Draws a circle with the specified radius in pixels.',
    example: 't.circle(60)',
    category: 'Movement'
  },
  {
    name: 'penup',
    signature: 'penup()',
    snippet: 'penup()',
    description: 'Lifts the pen up so moving the turtle will not draw a line.',
    example: 't.penup()\nt.goto(50, 50)\nt.pendown()',
    category: 'Color & Pen'
  },
  {
    name: 'pendown',
    signature: 'pendown()',
    snippet: 'pendown()',
    description: 'Puts the pen down so moving the turtle draws on the canvas.',
    example: 't.pendown()',
    category: 'Color & Pen'
  },
  {
    name: 'pensize',
    signature: 'pensize(width)',
    snippet: 'pensize(${1:3})',
    description: 'Sets the thickness/width of the line drawn by the turtle.',
    example: 't.pensize(5)',
    category: 'Color & Pen'
  },
  {
    name: 'color',
    signature: 'color(pen_color, fill_color=None)',
    snippet: 'color("${1:#38bdf8}")',
    description: 'Sets both pen color and fill color (can be name like "red" or hex "#38bdf8").',
    example: 't.color("#38bdf8", "#ec4899")',
    category: 'Color & Pen'
  },
  {
    name: 'pencolor',
    signature: 'pencolor(color)',
    snippet: 'pencolor("${1:cyan}")',
    description: 'Sets the color of the drawing line.',
    example: 't.pencolor("orange")',
    category: 'Color & Pen'
  },
  {
    name: 'fillcolor',
    signature: 'fillcolor(color)',
    snippet: 'fillcolor("${1:yellow}")',
    description: 'Sets the color used to fill closed shapes.',
    example: 't.fillcolor("#facc15")',
    category: 'Color & Pen'
  },
  {
    name: 'begin_fill',
    signature: 'begin_fill()',
    snippet: 'begin_fill()',
    description: 'Call this right BEFORE drawing a shape you want to fill with color.',
    example: 't.begin_fill()\nfor _ in range(4):\n    t.forward(100)\n    t.left(90)\nt.end_fill()',
    category: 'Fills'
  },
  {
    name: 'end_fill',
    signature: 'end_fill()',
    snippet: 'end_fill()',
    description: 'Call this right AFTER finishing drawing a shape to fill its interior.',
    example: 't.end_fill()',
    category: 'Fills'
  },
  {
    name: 'goto',
    signature: 'goto(x, y)',
    snippet: 'goto(${1:0}, ${2:0})',
    description: 'Teleports the turtle directly to coordinates (x, y) on the grid.',
    example: 't.goto(100, -50)',
    category: 'Movement'
  },
  {
    name: 'dot',
    signature: 'dot(size, color=None)',
    snippet: 'dot(${1:20})',
    description: 'Draws a circular filled dot at the turtle\'s current position.',
    example: 't.dot(25, "red")',
    category: 'Shapes'
  },
  {
    name: 'stamp',
    signature: 'stamp()',
    snippet: 'stamp()',
    description: 'Stamps a copy of the turtle shape onto the canvas.',
    example: 't.stamp()',
    category: 'Shapes'
  },
  {
    name: 'speed',
    signature: 'speed(speed_level)',
    snippet: 'speed(${1:6})',
    description: 'Sets animation speed (1=slow, 6=normal, 10=fast, 0=instant).',
    example: 't.speed(0) # Fastest',
    category: 'Control'
  },
  {
    name: 'shape',
    signature: 'shape(name)',
    snippet: 'shape("${1:turtle}")',
    description: 'Changes turtle icon: "turtle", "arrow", "circle", "square", "triangle", "classic".',
    example: 't.shape("turtle")',
    category: 'Shapes'
  },
  {
    name: 'hideturtle',
    signature: 'hideturtle()',
    snippet: 'hideturtle()',
    description: 'Hides the turtle cursor so only your clean drawing is visible.',
    example: 't.hideturtle()',
    category: 'Shapes'
  },
  {
    name: 'showturtle',
    signature: 'showturtle()',
    snippet: 'showturtle()',
    description: 'Makes the turtle cursor visible again.',
    example: 't.showturtle()',
    category: 'Shapes'
  },
  {
    name: 'clear',
    signature: 'clear()',
    snippet: 'clear()',
    description: 'Clears all drawing marks while keeping the turtle at its current position.',
    example: 't.clear()',
    category: 'Control'
  },
  {
    name: 'reset',
    signature: 'reset()',
    snippet: 'reset()',
    description: 'Clears all drawings and moves the turtle back to (0, 0) facing East.',
    example: 't.reset()',
    category: 'Control'
  },
  {
    name: 'home',
    signature: 'home()',
    snippet: 'home()',
    description: 'Moves the turtle back to origin (0, 0) facing East.',
    example: 't.home()',
    category: 'Movement'
  },
  {
    name: 'write',
    signature: 'write(arg)',
    snippet: 'write("${1:Hello}")',
    description: 'Writes text at current turtle position.',
    example: 't.write("Hello World")',
    category: 'Shapes'
  }
];

// Context-aware Next Line & Next Word AI-like Predictor
export function predictNextSuggestion(code: string, currentLineIndex: number = 0): NextSuggestion | null {
  const lines = code.split('\n');
  const totalLines = lines.length;
  const currentLine = (lines[currentLineIndex] || '').trim();
  const prevLine = (lines[currentLineIndex - 1] || '').trim();
  const allCode = code.trim();

  // 1. Fresh empty document
  if (!allCode || allCode === '') {
    return {
      text: 'import turtle\n\nt = turtle.Turtle()',
      description: 'Start your program by importing Python turtle and creating your turtle!',
      type: 'snippet'
    };
  }

  // 2. Just imported turtle
  if (allCode === 'import turtle' || (currentLine === 'import turtle' && totalLines <= 2)) {
    return {
      text: 't = turtle.Turtle()',
      description: 'Create your turtle named "t"',
      type: 'line'
    };
  }

  // 3. Just created turtle
  if (prevLine.includes('turtle.Turtle()') || currentLine.includes('turtle.Turtle()')) {
    return {
      text: 't.speed(5)\nt.shape("turtle")',
      description: 'Set initial turtle speed and shape',
      type: 'snippet'
    };
  }

  // 4. Inside a for loop header
  if (currentLine.startsWith('for ') && currentLine.endsWith(':')) {
    if (currentLine.includes('range(4)')) {
      return {
        text: '    t.forward(100)\n    t.left(90)',
        description: 'Draw 4 sides of a square with 90° turns',
        type: 'snippet'
      };
    }
    if (currentLine.includes('range(5)')) {
      return {
        text: '    t.forward(150)\n    t.right(144)',
        description: 'Draw 5 points of a golden star with 144° turns',
        type: 'snippet'
      };
    }
    return {
      text: '    t.forward(100)\n    t.left(60)',
      description: 'Add movement inside your loop',
      type: 'line'
    };
  }

  // 5. Just moved forward
  if (currentLine.includes('.forward(') || prevLine.includes('.forward(')) {
    const isIndented = currentLine.startsWith(' ') || prevLine.startsWith(' ');
    const prefix = isIndented ? '    ' : '';
    return {
      text: `${prefix}t.left(90)`,
      description: 'Turn left to form the next corner',
      type: 'line'
    };
  }

  // 6. Just turned left or right
  if (currentLine.includes('.left(') || currentLine.includes('.right(')) {
    const isIndented = currentLine.startsWith(' ');
    const prefix = isIndented ? '    ' : '';
    return {
      text: `${prefix}t.forward(100)`,
      description: 'Move forward along your new heading',
      type: 'line'
    };
  }

  // 7. Just started fill
  if (currentLine.includes('begin_fill()') || prevLine.includes('begin_fill()')) {
    return {
      text: 'for _ in range(4):\n    t.forward(100)\n    t.left(90)\nt.end_fill()',
      description: 'Draw your shape and seal it with end_fill()',
      type: 'snippet'
    };
  }

  // 8. Penup followed by goto
  if (currentLine.includes('.penup()') || prevLine.includes('.penup()')) {
    return {
      text: 't.goto(50, 50)\nt.pendown()',
      description: 'Jump to new coordinates and lower the pen',
      type: 'snippet'
    };
  }

  // 9. Drawing a circle
  if (currentLine.includes('.circle(')) {
    return {
      text: 't.left(30)',
      description: 'Rotate to create a repeating floral pattern',
      type: 'line'
    };
  }

  // Default helpful suggestion
  return {
    text: 't.forward(80)',
    description: 'Keep exploring: move forward or turn your turtle',
    type: 'word'
  };
}

// Student-friendly Syntax Checker & Diagnostic Engine
export function analyzePythonSyntax(code: string): SyntaxDiagnostic[] {
  const diagnostics: SyntaxDiagnostic[] = [];
  const lines = code.split('\n');

  let hasImport = false;
  let hasTurtleInit = false;
  let openBrackets = 0;
  let inFill = false;

  const validTurtleMethods = new Set(TURTLE_DOCS.map(d => d.name).concat([
    'fd', 'bk', 'rt', 'lt', 'setpos', 'setheading', 'width', 'up', 'down', 'ht', 'st', 'home', 'write'
  ]));

  lines.forEach((lineText, idx) => {
    const lineNum = idx + 1;
    const trimmed = lineText.trim();

    // Skip empty lines or pure comments
    if (!trimmed || trimmed.startsWith('#')) return;

    if (trimmed.includes('import turtle') || trimmed.includes('from turtle import')) {
      hasImport = true;
    }

    if (trimmed.match(/([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*(?:turtle\.)?(?:Turtle|Pen)\(\)/)) {
      hasTurtleInit = true;
    }

    // Check if code uses t.<method> without initializing t
    if (trimmed.match(/\bt\.[a-zA-Z_0-9]+/)) {
      if (!hasTurtleInit) {
        diagnostics.push({
          line: lineNum,
          message: 'Variable "t" is not defined. Create it with "t = turtle.Turtle()".',
          severity: 'error',
          suggestion: 'Add "t = turtle.Turtle()" after "import turtle".',
          replacement: 't = turtle.Turtle()\n' + lineText
        });
      }
    }

    // Bare "turtle" check
    if (trimmed === 'turtle' || trimmed === 'turtle;') {
      diagnostics.push({
        line: lineNum,
        message: 'Bare "turtle" statement: did you mean "import turtle"?',
        severity: 'error',
        suggestion: 'Change "turtle" to "import turtle"',
        replacement: lineText.replace(/\bturtle\b;?/, 'import turtle')
      });
    }

    // Strip inline # comments (outside quotes) before structural checks
    let codeWithoutComment = trimmed;
    let inS = false;
    let inD = false;
    for (let ci = 0; ci < trimmed.length; ci++) {
      const ch = trimmed[ci];
      if (ch === "'" && !inD) inS = !inS;
      else if (ch === '"' && !inS) inD = !inD;
      else if (ch === '#' && !inS && !inD) {
        codeWithoutComment = trimmed.slice(0, ci).trim();
        break;
      }
    }

    // 1. Missing Colon check for keywords (ignores trailing comments!)
    const controlKeywords = ['for ', 'while ', 'def ', 'if ', 'elif ', 'else'];
    for (const kw of controlKeywords) {
      if (
        (kw === 'else' ? codeWithoutComment === 'else' : codeWithoutComment.startsWith(kw)) &&
        !codeWithoutComment.endsWith(':')
      ) {
        diagnostics.push({
          line: lineNum,
          message: `Missing colon (:) at end of "${codeWithoutComment}"`,
          severity: 'error',
          suggestion: 'Python loops and conditionals require a colon (:) at the end of the line.',
          replacement: lineText.replace(codeWithoutComment, codeWithoutComment + ':')
        });
      }
    }

    // 2. Unbalanced brackets on this line (code only)
    for (const char of codeWithoutComment) {
      if (char === '(' || char === '[' || char === '{') openBrackets++;
      if (char === ')' || char === ']' || char === '}') openBrackets--;
    }

    // 3. String quotes check (code only)
    const singleQuotes = (codeWithoutComment.match(/'/g) || []).length;
    const doubleQuotes = (codeWithoutComment.match(/"/g) || []).length;
    if (singleQuotes % 2 !== 0 || doubleQuotes % 2 !== 0) {
      diagnostics.push({
        line: lineNum,
        message: 'Unclosed quotation mark in string',
        severity: 'error',
        suggestion: 'Make sure your color or text is enclosed in matching quotes, like "red" or \'#38bdf8\'.'
      });
    }

    // 4. Misspelled turtle methods check (e.g. t.foward, t.colr, t.circel)
    const methodMatch = trimmed.match(/t\.([a-zA-Z_0-9]+)\(/);
    if (methodMatch) {
      const calledMethod = methodMatch[1];
      if (!validTurtleMethods.has(calledMethod)) {
        // Find closest match
        let bestMatch = '';
        let bestDist = 999;
        for (const valid of validTurtleMethods) {
          const dist = levenshtein(calledMethod, valid);
          if (dist < bestDist) {
            bestDist = dist;
            bestMatch = valid;
          }
        }

        if (bestDist <= 3) {
          diagnostics.push({
            line: lineNum,
            message: `Unknown command "t.${calledMethod}()"`,
            severity: 'error',
            suggestion: `Did you mean "t.${bestMatch}()"?`,
            replacement: lineText.replace(`t.${calledMethod}`, `t.${bestMatch}`)
          });
        }
      }
    }

    // 5. Common error: t.color(red) without quotes
    const unquotedColorMatch = trimmed.match(/t\.(?:color|pencolor|fillcolor)\(([a-zA-Z]+)\)/);
    if (unquotedColorMatch) {
      const arg = unquotedColorMatch[1];
      const commonColors = ['red', 'blue', 'green', 'yellow', 'orange', 'purple', 'black', 'white', 'pink', 'cyan'];
      if (commonColors.includes(arg.toLowerCase())) {
        diagnostics.push({
          line: lineNum,
          message: `Color names must be strings with quotes: "${arg}"`,
          severity: 'warning',
          suggestion: `Change t.color(${arg}) to t.color("${arg}")`,
          replacement: lineText.replace(`(${arg})`, `("${arg}")`)
        });
      }
    }

    // 6. Track begin_fill / end_fill
    if (trimmed.includes('begin_fill()')) inFill = true;
    if (trimmed.includes('end_fill()')) inFill = false;
  });

  // Check unclosed brackets
  if (openBrackets !== 0) {
    diagnostics.push({
      line: lines.length,
      message: 'Unbalanced parentheses or brackets () in your program',
      severity: 'error',
      suggestion: 'Every open "(" must have a matching closing ")".'
    });
  }

  // Check unclosed fill
  if (inFill) {
    diagnostics.push({
      line: lines.length,
      message: 'Missing t.end_fill() to seal your colored shape',
      severity: 'warning',
      suggestion: 'You called t.begin_fill() earlier; add t.end_fill() when your shape drawing is finished!'
    });
  }

  // Warning if import turtle is missing (only when turtle commands are used)
  const usesTurtleCommands = /\b(?:turtle|my_turtle|t)\s*\.\s*(?:forward|fd|backward|bk|back|left|lt|right|rt|circle|dot|color|pencolor|fillcolor|pensize|width|penup|up|pendown|down|goto|setpos|setposition|setx|sety|setheading|seth|home|begin_fill|end_fill|speed|shape|stamp|write|hideturtle|ht|showturtle|st|clear|reset|bgcolor|done|mainloop|Turtle|Screen)\b/.test(code);
  if (!hasImport && usesTurtleCommands && code.trim().length > 10) {
    diagnostics.push({
      line: 1,
      message: 'Missing "import turtle" at the top of your program',
      severity: 'error',
      suggestion: 'Add "import turtle" so Python knows how to use turtle graphics.',
      replacement: 'import turtle\n' + code
    });
  }

  return diagnostics;
}

// Simple Levenshtein distance for typo detection
function levenshtein(a: string, b: string): number {
  const matrix: number[][] = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  return matrix[b.length][a.length];
}

// Register Monaco Autocomplete Providers for 2026 IDE Feel
export function setupMonacoProviders(monaco: typeof Monaco) {
  // 1. Completion Item Provider (IntelliSense)
  monaco.languages.registerCompletionItemProvider('python', {
    triggerCharacters: ['.', '(', '"', '#', ' '],
    provideCompletionItems: (model, position) => {
      const lineContent = model.getLineContent(position.lineNumber);
      const wordUntil = model.getWordUntilPosition(position);
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: wordUntil.startColumn,
        endColumn: wordUntil.endColumn,
      };

      const suggestions: Monaco.languages.CompletionItem[] = [];

      // If after "t."
      const isAfterTurtleDot = lineContent.slice(0, position.column - 1).trimEnd().endsWith('t.');

      if (isAfterTurtleDot) {
        TURTLE_DOCS.forEach(doc => {
          suggestions.push({
            label: doc.name,
            kind: monaco.languages.CompletionItemKind.Method,
            insertText: doc.snippet,
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: `t.${doc.signature}`,
            documentation: {
              value: `**${doc.description}**\n\n\`\`\`python\n${doc.example}\n\`\`\``
            },
            range
          });
        });
      } else {
        // Standard suggestions + keywords + snippets
        suggestions.push(
          {
            label: 'for loop (Square)',
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: 'for ${1:i} in range(4):\n    t.forward(${2:100})\n    t.left(90)',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: 'Repeat 4 times to draw a square',
            range
          },
          {
            label: 'for loop (Star)',
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: 'for ${1:i} in range(5):\n    t.forward(${2:140})\n    t.right(144)',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: 'Repeat 5 times to draw a 5-pointed star',
            range
          },
          {
            label: 'color fill block',
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: 't.color("${1:#38bdf8}", "${2:#ec4899}")\nt.begin_fill()\n${3:# drawing code here}\nt.end_fill()',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: 'Fill enclosed shape with colors',
            range
          },
          {
            label: 'color palette list',
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: 'colors = ["#ff0055", "#00f0ff", "#ffe600", "#39ff14", "#bf00ff"]',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: 'List of vibrant rainbow colors',
            range
          }
        );

        // Add turtle object method shortcuts
        TURTLE_DOCS.forEach(doc => {
          suggestions.push({
            label: `t.${doc.name}`,
            kind: monaco.languages.CompletionItemKind.Function,
            insertText: `t.${doc.snippet}`,
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: `t.${doc.signature}`,
            documentation: {
              value: doc.description
            },
            range
          });
        });
      }

      return { suggestions };
    }
  });

  // 2. Monaco Inline Completion Provider (Ghost Text Next-Word / Next-Line)
  monaco.languages.registerInlineCompletionsProvider('python', {
    provideInlineCompletions: (model, position) => {
      const lineContent = model.getLineContent(position.lineNumber);
      const textBeforeCursor = lineContent.substring(0, position.column - 1);
      const fullCode = model.getValue();

      const items: Monaco.languages.InlineCompletion[] = [];

      // Ghost text rules:
      if (textBeforeCursor.trim() === 't.') {
        items.push({
          insertText: 'forward(100)',
          range: {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: position.column,
            endColumn: position.column
          }
        });
      } else if (textBeforeCursor.endsWith('t.for')) {
        items.push({
          insertText: 'ward(100)',
          range: {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: position.column,
            endColumn: position.column
          }
        });
      } else if (textBeforeCursor.endsWith('t.col')) {
        items.push({
          insertText: 'or("#38bdf8")',
          range: {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: position.column,
            endColumn: position.column
          }
        });
      } else if (textBeforeCursor.endsWith('for i in range(')) {
        items.push({
          insertText: '4):\n    t.forward(100)\n    t.left(90)',
          range: {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: position.column,
            endColumn: position.column
          }
        });
      } else if (textBeforeCursor.trim() === '' && position.lineNumber > 1) {
        // Empty new line: suggest next logical line
        const pred = predictNextSuggestion(fullCode, position.lineNumber - 2);
        if (pred) {
          items.push({
            insertText: pred.text,
            range: {
              startLineNumber: position.lineNumber,
              endLineNumber: position.lineNumber,
              startColumn: position.column,
              endColumn: position.column
            }
          });
        }
      }

      return { items };
    },
    disposeInlineCompletions: () => {}
  });

  // 3. Hover Documentation Cards
  monaco.languages.registerHoverProvider('python', {
    provideHover: (model, position) => {
      const word = model.getWordAtPosition(position);
      if (!word) return null;

      const doc = TURTLE_DOCS.find(d => d.name === word.word);
      if (doc) {
        return {
          range: new monaco.Range(
            position.lineNumber,
            word.startColumn,
            position.lineNumber,
            word.endColumn
          ),
          contents: [
            { value: `### 🐢 \`t.${doc.signature}\`` },
            { value: `**Category:** ${doc.category}\n\n${doc.description}` },
            { value: `\`\`\`python\n${doc.example}\n\`\`\`` }
          ]
        };
      }
      return null;
    }
  });
}
