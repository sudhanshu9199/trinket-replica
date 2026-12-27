// Skulpt Runner for Standard Python 3 & Turtle execution in browser
declare const Sk: any;

export interface SkulptExecutionResult {
  success: boolean;
  output: string[];
  error?: string;
  errorLine?: number;
}

export class SkulptRunner {
  private isRunning: boolean = false;

  public get running(): boolean {
    return this.isRunning;
  }

  public async run(
    code: string,
    targetElementId: string,
    onPrint: (text: string) => void,
    canvasWidth: number = 550,
    canvasHeight: number = 450
  ): Promise<SkulptExecutionResult> {
    if (typeof Sk === 'undefined') {
      return {
        success: false,
        output: [],
        error: 'Skulpt Python runtime is still initializing. Please wait a second and try again!'
      };
    }

    const outputLogs: string[] = [];

    // Retrieve and safely clear previous canvas container
    const container = document.getElementById(targetElementId);
    if (container) {
      if ((container as any).turtleInstance) {
        try {
          (container as any).turtleInstance.reset();
        } catch {
          delete (container as any).turtleInstance;
        }
      }
      container.innerHTML = '';
    }

    function outf(text: string) {
      outputLogs.push(text);
      onPrint(text);
    }

    function builtinRead(x: string) {
      if (Sk.builtinFiles === undefined || Sk.builtinFiles['files'][x] === undefined) {
        throw new Error(`File not found: '${x}'`);
      }
      return Sk.builtinFiles['files'][x];
    }

    // Configure Skulpt
    Sk.pre = 'output';
    Sk.configure({
      output: outf,
      read: builtinRead,
      __future__: Sk.python3
    });

    // Auto calculate responsive dimensions (supports narrow mobile portrait screens)
    let finalWidth = canvasWidth;
    let finalHeight = canvasHeight;
    if (container && container.parentElement) {
      const parentRect = container.parentElement.getBoundingClientRect();
      if (parentRect.width > 120 && parentRect.height > 120) {
        finalWidth = Math.min(600, Math.max(220, Math.floor(parentRect.width) - 24));
        finalHeight = Math.min(500, Math.max(220, Math.floor(parentRect.height) - 24));
      }
    }

    (Sk.TurtleGraphics || (Sk.TurtleGraphics = {})).target = targetElementId;
    Sk.TurtleGraphics.width = finalWidth;
    Sk.TurtleGraphics.height = finalHeight;
    Sk.TurtleGraphics.animate = true;

    // Normalize Python turtle commands for Skulpt standard compliance:
    // In Skulpt, Screen().bgcolor(...) is the standard way to set background color.
    const normalizedCode = code.replace(/turtle\.bgcolor\(/g, 'turtle.Screen().bgcolor(');

    this.isRunning = true;

    try {
      await Sk.misceval.asyncToPromise(() => {
        return Sk.importMainWithBody('<stdin>', false, normalizedCode, true);
      });

      this.isRunning = false;
      return {
        success: true,
        output: outputLogs
      };
    } catch (err: any) {
      this.isRunning = false;
      const rawError = err.toString();
      
      // Extract line number if present
      const lineMatch = rawError.match(/on line (\d+)/i) || rawError.match(/line (\d+)/i);
      const errorLine = lineMatch ? parseInt(lineMatch[1], 10) : undefined;

      // Make error message student-friendly
      let friendlyError = rawError;
      if (rawError.includes('ParseError') || rawError.includes('SyntaxError')) {
        friendlyError = `Syntax Issue ${errorLine ? `at line ${errorLine}` : ''}: Check for missing colons (:), unclosed quotes (""), or mismatched brackets.`;
      } else if (rawError.includes('IndentationError')) {
        friendlyError = `Indentation Issue ${errorLine ? `at line ${errorLine}` : ''}: Python relies on tidy indentations (use 4 spaces inside loops and functions).`;
      } else if (rawError.includes('NameError')) {
        friendlyError = `Name Unknown ${errorLine ? `at line ${errorLine}` : ''}: Make sure you declared the variable or spelled the function name correctly.`;
      }

      return {
        success: false,
        output: outputLogs,
        error: friendlyError,
        errorLine
      };
    }
  }

  public stop() {
    this.isRunning = false;
    const container = document.getElementById('skulpt-canvas-target');
    if (container && (container as any).turtleInstance) {
      try {
        (container as any).turtleInstance.reset();
      } catch {}
    }
  }
}

export const skulptRunner = new SkulptRunner();
