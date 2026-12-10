# Auralis — Sensory Study Sanctuary

> An ultra-premium, tactile web application integrating a rhythmic Pomodoro engine, atmospheric audio, science-backed cognitive tools, and continuous behavioral telemetry into a silky-smooth 60 FPS single-page experience.

![Auralis Preview](https://via.placeholder.com/1200x600/070A12/8B5CF6?text=Auralis+Sensory+Study+Sanctuary)

## ✨ Features

### 🎯 Hero Sanctuary (Pomodoro Engine)
- **Zero-Drift Timer**: Unix timestamp-based timing that never lags, even in background tabs
- **Presets**: Classic 25/5, Deep Flow 50/10, Ultradian 90/20, plus custom durations
- **Breathing Ring**: SVG dash-offset animation with aurora glow synced to 4-second breathing pace
- **Phase Transitions**: Haptic vibration + resonant glass bell chimes via Web Audio API
- **Focus Shield Mode**: One-click Zen mode hiding everything except timer and audio

### 🎵 Dual-Core Audio Engine
- **Spotify Integration**: Web Playback SDK with graceful fallback to embedded players
- **Offline Zen Generator**: Web Audio synthesis of pink noise, rainfall, campfire, ocean waves
- **Reactive Visualizer**: 5-bar equalizer syncing to timer state
- **Spatial Ambience**: Built-in generators requiring zero network connectivity

### 🧠 Cognitive Tools Suite
- **Active Recall Flashcards**: 3D perspective flip with SM-2 spaced repetition scheduling
- **Feynman Concept Lab**: Split-pane explanation editor with real-time "Jargon Hunter"
- **Retention Analytics**: Visual decay curves based on SuperMemo-2 algorithm

### 📊 Telemetry & Flow Analytics
- **Live Stats**: Daily focus minutes, streak counter, sessions completed, cognitive load
- **Weekly Heatmap**: 12-week activity visualization with intensity gradients
- **Offline-First**: All data persisted to localStorage

## 🎨 Visual Architecture — "Midnight Aurora"

| Element | Specification |
|---------|---------------|
| **Void Canvas** | Deep Ink `#070A12` → Obsidian Navy `#0B0F1A` |
| **Ethereal Accents** | Aurora Violet `#8B5CF6`, Lucid Cyan `#22D3EE`, Velvet Rose `#FB7185` |
| **Typography** | Fraunces (serif, headings) + General Sans/Satoshi (mono, data) |
| **Glassmorphism** | `rgba(15,23,42,0.55)` + `backdrop-blur(24px)` + gradient borders |
| **GPU Background** | 3 floating radial orbs with `filter: blur(120px)` |
| **Film Grain** | SVG turbulence overlay at 3.5% opacity, `mix-blend-mode: overlay` |

## ⚡ Technical Stack

| Layer | Technology |
|-------|------------|
| **Framework** | Next.js 15 (App Router) + React 19 + TypeScript (strict) |
| **Styling** | Tailwind CSS v4 + Framer Motion |
| **State** | Zustand with localStorage persistence |
| **Audio** | Native Web Audio API (no external dependencies) |
| **Performance** | 60 FPS invariants, zero-drift timer, hardware-accelerated transforms |

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

Open [http://localhost:3000](http://localhost:3000) to experience Auralis.

## ⌨️ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Space` | Play/Pause timer |
| `R` | Reset timer |
| `Z` | Toggle Zen Mode |
| `F` | Focus Flashcards tab |
| `1` | Focus phase |
| `2` | Short break |
| `3` | Long break |
| `M` | Toggle audio |
| `S` | Toggle ambient/silence |

## ♿ Accessibility

- **WCAG AAA** contrast ratios on all text
- **Full keyboard navigation** with visible focus rings
- **Respects `prefers-reduced-motion`** — instant opacity fades
- **Semantic HTML** with ARIA labels and roles
- **Screen reader optimized** with live regions for timer updates

## 📱 Performance

- **Zero-drift timer** using `performance.now()` — no `setInterval` lag
- **GPU-accelerated** transforms with `will-change` and `translate3d`
- **Spring physics** tuned: mass 0.8, stiffness 260, damping 20
- **Code-split** components with dynamic imports
- **Offline-capable** — all audio generated client-side

## 🔧 Configuration

Environment variables (optional):
```env
NEXT_PUBLIC_SPOTIFY_CLIENT_ID=your_spotify_client_id
```

## 📄 License

MIT License — feel free to use for personal or commercial projects.

---

Built with precision for deep work. 🌌