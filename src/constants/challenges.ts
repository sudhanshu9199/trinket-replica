import type { Challenge } from '../types/challenges';

export const TURTLE_CHALLENGES: Challenge[] = [
  {
    id: 'triangle-mission',
    title: 'Mission 1: The Magic Triangle',
    difficulty: 'Level 1',
    description: 'Draw an equilateral triangle using a loop or 3 straight steps.',
    goal: 'Each exterior turn of an equilateral triangle is 120 degrees (360 / 3 = 120).',
    hint: 'Use a loop with range(3), move t.forward(120) and turn t.left(120)!',
    solutionKeywords: ['forward', 'left', '120'],
    starterCode: `# 📐 Mission 1: Draw an Equilateral Triangle
import turtle

t = turtle.Turtle()
t.speed(3)
t.color("#38bdf8")

# Hint: A triangle has 3 sides and 120 degree turns!
# Write your code below:

`
  },
  {
    id: 'octagon-mission',
    title: 'Mission 2: Stop Sign Octagon',
    difficulty: 'Level 2',
    description: 'Draw an 8-sided red stop sign and fill it with color.',
    goal: 'An octagon has 8 sides. Each turn is 360 / 8 = 45 degrees.',
    hint: 'Use t.begin_fill(), a loop for i in range(8) with t.forward(70) and t.left(45), then t.end_fill()!',
    solutionKeywords: ['begin_fill', 'end_fill', 'range(8)', '45'],
    starterCode: `# 🛑 Mission 2: Stop Sign Octagon
import turtle

t = turtle.Turtle()
t.speed(4)
t.color("#ef4444", "#dc2626")

# Goal: Fill an 8-sided polygon with red color
# Hint: 360 / 8 = 45 degrees per turn!

`
  },
  {
    id: 'color-wheel',
    title: 'Mission 3: Vibrant Color Wheel',
    difficulty: 'Level 2',
    description: 'Use a list of 6 distinct colors to draw a rotating hexagonal star.',
    goal: 'Cycle through colors using indexing: colors[i % 6].',
    hint: 'Use colors = ["red", "blue", "green", "yellow", "purple", "orange"] and loop 6 times with 60 degree turns.',
    solutionKeywords: ['pencolor', 'left', '60'],
    starterCode: `# 🎨 Mission 3: Vibrant Color Wheel
import turtle

t = turtle.Turtle()
t.speed(6)

colors = ["#ff0055", "#00f0ff", "#ffe600", "#39ff14", "#bf00ff", "#ff8000"]

# Draw 6 colored segments turning 60 degrees each!

`
  },
  {
    id: 'olympic-rings',
    title: 'Mission 4: Olympic Rings',
    difficulty: 'Level 3',
    description: 'Draw multiple circles side-by-side using penup() and pendown().',
    goal: 'Move between circles without drawing connecting lines.',
    hint: 'Call t.penup(), t.goto(x, y), t.pendown(), then t.circle(40)!',
    solutionKeywords: ['penup', 'pendown', 'circle', 'goto'],
    starterCode: `# ⭕ Mission 4: Olympic Rings
import turtle

t = turtle.Turtle()
t.speed(5)
t.pensize(4)

# Ring 1: Blue
t.pencolor("#3b82f6")
t.circle(40)

# Ring 2: Next ring without drawing the path!
# Use t.penup(), t.goto(...), t.pendown()

`
  },
  {
    id: 'hypnotic-tunnel',
    title: 'Mission 5: Hypnotic Tunnel',
    difficulty: 'Master',
    description: 'Build an expanding square spiral where each step is slightly longer than the last.',
    goal: 'In a loop with range(50), make forward distance depend on the loop counter (e.g. forward(i * 4)).',
    hint: 'for i in range(50): t.forward(i * 4); t.left(90)',
    solutionKeywords: ['range', 'forward', '90'],
    starterCode: `# 🌀 Mission 5: Hypnotic Tunnel
import turtle

t = turtle.Turtle()
t.speed(8)
t.pencolor("#a855f7")

# Make the forward step grow bigger every loop iteration!
# Example: t.forward(i * 4)

`
  }
];

