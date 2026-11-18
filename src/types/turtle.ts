export type TurtleShape = 'turtle' | 'arrow' | 'rocket' | 'wand' | 'robot' | 'circle';

export interface TurtleState {
  x: number;
  y: number;
  heading: number; // in degrees (0 = East, 90 = North)
  isPenDown: boolean;
  penColor: string;
  fillColor: string;
  penSize: number;
  isFilling: boolean;
  visible: boolean;
  speed: number; // 0 to 10
}

export interface StampItem {
  x: number;
  y: number;
  heading: number;
  color: string;
  shape: TurtleShape;
  size?: number;
}

export interface TurtleCommand {
  id: number;
  type: 
    | 'forward' 
    | 'backward' 
    | 'left' 
    | 'right' 
    | 'goto' 
    | 'setx' 
    | 'sety' 
    | 'setheading'
    | 'home'
    | 'circle' 
    | 'dot' 
    | 'stamp'
    | 'write'
    | 'penup' 
    | 'pendown' 
    | 'pencolor' 
    | 'fillcolor' 
    | 'color'
    | 'pensize' 
    | 'begin_fill' 
    | 'end_fill' 
    | 'clear' 
    | 'reset' 
    | 'speed'
    | 'shape'
    | 'bgcolor'
    | 'hideturtle'
    | 'showturtle'
    | 'print';
  args: any[];
  line: number;
  text: string;
}

export interface CodeTemplate {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Creative' | 'Advanced';
  description: string;
  icon: string;
  tags: string[];
  code: string;
}

export interface SyntaxDiagnostic {
  line: number;
  message: string;
  severity: 'error' | 'warning' | 'hint';
  suggestion?: string;
  replacement?: string;
}

export interface NextSuggestion {
  text: string;
  description: string;
  prefix?: string;
  type: 'line' | 'word' | 'snippet';
}
