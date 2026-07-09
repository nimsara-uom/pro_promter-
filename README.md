# Toastiee

A clean, minimal teleprompter app for speakers, presenters, and content creators.

Live demo: https://toastiee.netlify.app/

## Features

- **Smooth scrolling** — auto-scrolls your script at an adjustable speed
- **Mirror mode** — flips text horizontally for use with teleprompter hardware
- **Adjustable font size** — scale text from 16px up to 120px
- **Fullscreen mode** — distraction-free presenting
- **Elapsed timer** — track how long you've been speaking
- **Script editor** — paste and edit your script in-app
- **Persistent settings** — speed, font size, and script are saved in your browser
- **Keyboard shortcuts** — `Space` to play/pause, `↑ ↓` to scroll manually
- **Responsive** — works on desktop and mobile

## Tech Stack

- [React 19](https://react.dev/) + TypeScript
- [Vite](https://vitejs.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Motion](https://motion.dev/) for animations
- [Lucide React](https://lucide.dev/) for icons

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the dev server:**
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run TypeScript type check |

## Usage

1. Click the **✎ Edit** button and paste your script.
2. Click **Update Teleprompter** to load it.
3. Press **▶ Play** (or `Space`) to start scrolling.
4. Adjust **Speed** and **Size** sliders to your preference.
5. Toggle **Mirror** if you're using a physical teleprompter reflector.
6. Use **Full** to go fullscreen for presenting.
