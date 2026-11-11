# 🐢 TurtleTrinket 2026 - Modern Python Turtle Studio for Students

**TurtleTrinket 2026** is a browser-based, interactive Python Turtle coding environment designed specifically for school students and educators, crafted by **Sudhanshu Ghosh**. Inspired by Trinket.io and modern 2026 developer tools, it combines AI-guided autocomplete, real-time syntax checking, interactive step-by-step canvas animations, and dual execution engines (High-performance 60 FPS HTML5 Canvas Simulator + Standard Skulpt Python 3 runtime).

---

## 🚀 Key Features

### 1. 💡 Next-Word, Syntax & Line Suggestion Engine
- **Monaco Inline Completions (Ghost Text)**: Context-aware suggestions that predict next words, commands, and lines as students type (press `Tab` to accept).
- **IntelliSense Autocomplete & Snippets**: Full parameter docs, interactive examples, and category-tagged methods (`forward`, `backward`, `left`, `right`, `circle`, `color`, `pencolor`, `fillcolor`, `begin_fill`, `end_fill`, etc.).
- **Smart Floating Suggestion Bar**: Displays top recommendations for next coding moves with 1-click insertion and quick-action starter pills (Square, Star, Circle, Rainbow Palette, Fill Block).
- **Real-Time Student Syntax Doctor**: Automatically checks code on the fly for common school student mistakes:
  - Missing colons (`:`) after loops and functions
  - Mismatched quotes (`""`) or unclosed parentheses `()`
  - Misspelled commands (e.g., `t.foward` → suggests `t.forward`)
  - Unquoted color strings (e.g., `t.color(red)` → auto-fixes to `t.color("red")`)
  - Provides a 1-click **"Fix"** button!

### 2. 🎨 Live Interactive Animation Canvas
- **60 FPS Smooth Vector Motion**: Watch the turtle rotate and draw line-by-line with real-time stroke interpolation.
- **Turtle Avatar Chooser**: Switch between 🐢 Cute Green Turtle, 🚀 Rocket, 🪄 Magic Wand, 🤖 Robot, or 🔺 Classic Sleek Arrow.
- **Cartesian Coordinate Grid Overlay**: Real-time Cartesian plane (X: -250 to +250, Y: -250 to +250) with (0,0) origin, helping students visualize coordinates.
- **Live Telemetry HUD**: Displays instant `(X, Y)` position, heading angle `(θ°)`, pen state (`Drawing` vs `Up`), and active pen color chip.
- **Step-by-Step Debugger**: Step forward one line at a time with corresponding line highlighting in the editor.
- **Adjustable Speed Slider**: From slow motion (0.25x for angle observation) to 15x and instant rendering (⚡ Instant).

### 3. ⚙️ Dual Execution Engines
- **Interactive Animator**: Custom high-speed engine featuring step debugging, audio effects, live line highlighting, and telemetry.
- **Skulpt Python 3 Runtime**: Standard Trinket-compatible in-browser Python interpreter with full Python standard library support (stored offline in `/vendor/`).

### 4. 📚 Preloaded School Curriculum Gallery
1. **Neon Rainbow Spiral** (Loops, colors, angles)
2. **Vibrant Square & Fills** (4-sided polygon, 90° turns, shape filling)
3. **5-Pointed Magic Star** (Golden geometry, 144° turns)
4. **Blooming Geometric Flower** (Circular petals & color shifts)
5. **Cozy House & Golden Sun** (Compound architectural shapes & fills)
6. **Winter Koch Snowflake** (Fractal recursion)
7. **Hypnotic Spirograph** (Mathematical rotary patterns)
8. **Blank Playground** (Free creation canvas)

### 5. 🔊 Sensory Audio & Gamification
- Web Audio API sound synthesis: realistic pen sketching sounds, angle clicks, and celebration fanfare.
- Confetti bursts upon program completion!
- Export drawing as PNG with personalized student programmer certificate.

---

## 🛠️ Tech Stack (2026 Trend)
- **Framework**: Vite 8 + React 19 + TypeScript
- **Styling**: Tailwind CSS v4 with `@tailwindcss/vite`
- **Editor**: Monaco Editor (`@monaco-editor/react`)
- **Icons**: Lucide React
- **Celebrations**: Canvas-Confetti
- **Audio**: Web Audio API (Zero external assets needed)
- **Engines**: Skulpt 1.2.0 (Offline bundled) + Custom HTML5 Canvas Engine

---

## 🏃 Running the Application

### Development Server
```bash
npm run dev
```
Open [http://localhost:5173/](http://localhost:5173/) in your web browser.

### Production Build
```bash
npm run build
npm run preview
```
