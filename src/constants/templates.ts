import type { CodeTemplate } from '../types/turtle';

export const CODE_TEMPLATES: CodeTemplate[] = [
  {
    id: 'blank-canvas',
    title: 'Empty Code Area',
    difficulty: 'Beginner',
    description: 'A fresh, empty code area ready for your custom Python Turtle code.',
    icon: '✨',
    tags: ['Blank', 'Scratch'],
    code: ''
  },
  {
    id: 'triangle-for-loop',
    title: 'Triangle (For Loop)',
    difficulty: 'Beginner',
    description: 'Draw a triangle using a for loop repeating 3 times with 120° turns.',
    icon: '🔺',
    tags: ['For Loop', 'Triangle', 'Book'],
    code: `# 🔺 Drawing a Triangle with a For Loop
import turtle

my_turtle = turtle.Turtle()

for i in range(3):          # Repeat 3 times for a triangle
    my_turtle.forward(100)  # Move forward by 100 units
    my_turtle.right(120)    # Turn right by 120 degrees

turtle.done()
`
  },
  {
    id: 'while-countdown',
    title: 'Countdown (While Loop)',
    difficulty: 'Beginner',
    description: 'Use a while loop to count down until a condition becomes False.',
    icon: '⏳',
    tags: ['While Loop', 'Print', 'Book'],
    code: `# ⏳ Counting Down with a While Loop
count = 10
while count > 0:
    print (count)
    count = count - 1  # Decrease the number by 1
`
  },
  {
    id: 'purple-spiral',
    title: 'Purple Spiral (Program 1)',
    difficulty: 'Beginner',
    description: 'Draw a colourful spiral on a light blue background using a for loop.',
    icon: '💜',
    tags: ['Spiral', 'For Loop', 'Book'],
    code: `# 💜 Program 1: Draw a Spiral
import turtle

# Set up the screen
screen = turtle.Screen()
screen.bgcolor("lightblue")  # Background colour

# Set up the turtle
my_turtle = turtle.Turtle()
my_turtle.color("purple")    # Set pen colour

# Draw a spiral
for i in range(100):         # Loop 100 times
    my_turtle.forward(i * 2) # Move forward by increasing distance
    my_turtle.right(30)      # Turn right by 30 degrees

# Finish the turtle graphics
turtle.done()
`
  },
  {
    id: 'cyan-spiral-final',
    title: 'Cyan Spiral (Final Code)',
    difficulty: 'Beginner',
    description: 'Adjusted 45° cyan spiral on a black background from Block 17.',
    icon: '🌌',
    tags: ['Spiral', 'Art', 'Book'],
    code: `# 🌌 Block 17 Final Code: Adjusted Spiral
import turtle

# Set up the screen
screen = turtle.Screen()
screen.bgcolor("black")      # Background colour

# Set up the turtle
my_turtle = turtle.Turtle()
my_turtle.color("cyan")      # Pen colour

# Draw an adjusted spiral
for i in range(150):         # Loop 150 times
    my_turtle.forward(i * 3) # Move forward by increasing distance
    my_turtle.right(45)      # Turn right by 45 degrees

# Finish the turtle graphics
turtle.done()
`
  },
  {
    id: 'mandala-diy',
    title: 'Mandala Pattern (DIY)',
    difficulty: 'Intermediate',
    description: 'Draw a colourful mandala pattern using circles (36 × 10° = 360°).',
    icon: '🪷',
    tags: ['Mandala', 'Circles', 'Book'],
    code: `# 🪷 Do It Yourself: Colourful Mandala Pattern
import turtle

screen = turtle.Screen()
screen.bgcolor("white")

my_turtle = turtle.Turtle()
my_turtle.speed(0)
my_turtle.color("red")

for i in range(36):          # 36 * 10 = 360 degrees
    my_turtle.circle(75)
    my_turtle.right(10)

turtle.done()
`
  },
  {
    id: 'rainbow-spiral',
    title: 'Neon Rainbow Spiral',
    difficulty: 'Beginner',
    description: 'Learn loops, colors, and dynamic line lengths with an electric spiral.',
    icon: '🌀',
    tags: ['Loops', 'Colors', 'Math'],
    code: `# 🌀 Neon Rainbow Spiral
import turtle

t = turtle.Turtle()
t.speed(8)
turtle.bgcolor("#0a0f1d")

colors = ["#ff0055", "#00f0ff", "#ffe600", "#39ff14", "#bf00ff", "#ff8000"]

for i in range(70):
    t.pencolor(colors[i % 6])
    t.pensize(i / 15 + 1)
    t.forward(i * 3 + 5)
    t.left(59)

print("✨ Rainbow spiral complete! Try changing the angle to 61 or 89 degrees.")
`
  },
  {
    id: 'square-basics',
    title: 'Vibrant Square & Fills',
    difficulty: 'Beginner',
    description: 'The foundation of Python turtle graphics: sides, 90-degree turns, and shape fills.',
    icon: '🟩',
    tags: ['Basics', 'Fill', 'Geometry'],
    code: `# 🟩 Vibrant Square with Fill
import turtle

t = turtle.Turtle()
t.speed(3)
t.pensize(4)

# Set vibrant colors
t.color("#00d2ff", "#ff76ac")

# Begin filling our shape
t.begin_fill()

for step in range(4):
    t.forward(140)
    t.left(90)

# Seal and paint the inside!
t.end_fill()

t.penup()
t.goto(-70, -100)
print("🎉 Great job! You created a filled square with 4 loops.")
`
  },
  {
    id: 'magic-star',
    title: '5-Pointed Magic Star',
    difficulty: 'Beginner',
    description: 'Use 144-degree golden geometry to draw an enchanting glowing star.',
    icon: '⭐',
    tags: ['Star', 'Angles', 'Loops'],
    code: `# ⭐ 5-Pointed Magic Star
import turtle

t = turtle.Turtle()
t.speed(4)
turtle.bgcolor("#0b132b")

t.color("#ffd166", "#ef476f")
t.pensize(3)

t.penup()
t.goto(-80, 20)
t.pendown()

t.begin_fill()
for i in range(5):
    t.forward(160)
    t.right(144)
t.end_fill()

print("⭐ Magic star drawn! Did you know 144 degrees makes the 5 golden points?")
`
  },
  {
    id: 'blooming-flower',
    title: 'Blooming Geometric Flower',
    difficulty: 'Intermediate',
    description: 'Combine circles, turns, and color shifts to blossom a petal flower.',
    icon: '🌸',
    tags: ['Circles', 'Petals', 'Art'],
    code: `# 🌸 Blooming Geometric Flower
import turtle

t = turtle.Turtle()
t.speed(7)
turtle.bgcolor("#111827")

colors = ["#f43f5e", "#ec4899", "#d946ef", "#a855f7", "#8b5cf6", "#6366f1"]
t.pensize(2)

for i in range(12):
    t.pencolor(colors[i % 6])
    t.circle(70)
    t.left(30)

# Add a radiant flower center
t.color("#fbbf24")
t.penup()
t.goto(0, 70)
t.dot(35)

print("🌸 Flower in full bloom! Try changing t.circle(70) radius.")
`
  },
  {
    id: 'sunny-house',
    title: 'Cozy House & Golden Sun',
    difficulty: 'Creative',
    description: 'Draw a complete scene: square walls, triangle roof, door, and a shining sun.',
    icon: '🏠',
    tags: ['Scene', 'Multi-shape', 'Story'],
    code: `# 🏠 Cozy House & Golden Sun
import turtle

t = turtle.Turtle()
t.speed(5)
t.pensize(3)

# 1. Draw Walls (Square)
t.penup()
t.goto(-70, -80)
t.pendown()
t.color("#3b82f6", "#93c5fd")
t.begin_fill()
for _ in range(4):
    t.forward(140)
    t.left(90)
t.end_fill()

# 2. Draw Roof (Equilateral Triangle)
t.penup()
t.goto(-80, 60)
t.pendown()
t.color("#ef4444", "#fca5a5")
t.begin_fill()
t.forward(160)
t.left(120)
t.forward(160)
t.left(120)
t.forward(160)
t.left(120)
t.end_fill()

# 3. Draw Cozy Door
t.penup()
t.goto(-20, -80)
t.pendown()
t.color("#78350f", "#b45309")
t.begin_fill()
for _ in range(2):
    t.forward(40)
    t.left(90)
    t.forward(70)
    t.left(90)
t.end_fill()

# 4. Draw Smiling Golden Sun in Sky
t.penup()
t.goto(120, 120)
t.pendown()
t.color("#eab308", "#fde047")
t.begin_fill()
t.circle(30)
t.end_fill()

t.hideturtle()
print("🏡 Beautiful house created! You are now an architectural coder.")
`
  },
  {
    id: 'fractal-snowflake',
    title: 'Winter Koch Snowflake',
    difficulty: 'Advanced',
    description: 'Discover the power of recursive functions with a breathtaking fractal snowflake.',
    icon: '❄️',
    tags: ['Fractal', 'Recursion', 'Math'],
    code: `# ❄️ Winter Koch Snowflake (Fractal)
import turtle

t = turtle.Turtle()
t.speed(0) # Fastest speed
turtle.bgcolor("#030712")
t.pencolor("#38bdf8")
t.pensize(2)

def koch_curve(length, depth):
    if depth == 0:
        t.forward(length)
    else:
        for angle in [60, -120, 60, 0]:
            koch_curve(length / 3, depth - 1)
            t.left(angle)

# Position turtle at top left
t.penup()
t.goto(-100, 60)
t.pendown()

# 3 sides make a full snowflake
for _ in range(3):
    koch_curve(200, 2)
    t.right(120)

t.hideturtle()
print("❄️ Koch Snowflake fractal generated through recursion!")
`
  },
  {
    id: 'spirograph',
    title: 'Hypnotic Spirograph Rings',
    difficulty: 'Intermediate',
    description: 'Overlapping circular patterns that rotate continuously like a toy spirograph.',
    icon: '🎯',
    tags: ['Patterns', 'Circles', 'Art'],
    code: `# 🎯 Hypnotic Spirograph
import turtle

t = turtle.Turtle()
t.speed(9)
turtle.bgcolor("#09090b")
t.pensize(2)

palette = ["#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899"]

for i in range(36):
    t.color(palette[i % 4])
    t.circle(80)
    t.left(10)

print("🎯 Spirograph completed! 36 loops of 10 degrees = full 360 circle!")
`
  },
  {
    id: 'blank-playground',
    title: 'New Blank Playground',
    difficulty: 'Beginner',
    description: 'Start fresh with standard setup code and build your own imagination.',
    icon: '🚀',
    tags: ['Freeplay', 'Custom'],
    code: `# 🚀 My Python Turtle Masterpiece
import turtle

# Create our active turtle
t = turtle.Turtle()
t.speed(5)
t.shape("turtle")
t.color("#22c55e")

# Start coding below! 
# Try:
# t.forward(100)
# t.right(90)

t.forward(100)
t.left(90)
t.forward(100)

print("Hello young programmer! What will you create today?")
`
  }
];
