# Minecraft Browser Edition

A browser-based Minecraft clone built with React, React Three Fiber, and TypeScript. Explore a procedurally generated 3D voxel world, break and place blocks, manage inventory, and experience a dynamic day/night cycle — all running in your browser with no server required.

For the full product specification, see [SPEC.md](./SPEC.md).

## Prerequisites

- **Node.js** 18.0.0 or higher
- **npm** 9.0.0 or higher (comes with Node.js)
- A modern browser with WebGL 2.0 support:
  - Google Chrome (recommended)
  - Mozilla Firefox
  - Safari
  - Edge

## Installation

Clone the repository and install dependencies:

```bash
git clone <repository-url>
cd minecraft-browser
npm install
```

## Running

Start the development server:

```bash
npm run dev
```

Or use the alias:

```bash
npm start
```

The game will be available at `http://localhost:5173` (or the next available port).

## Building

Build for production:

```bash
npm run build
```

This runs TypeScript compilation followed by Vite's production build. Output is written to the `dist/` directory.

Preview the production build locally:

```bash
npm run preview
```

## Controls

| Action | Control |
|--------|---------|
| Move forward | W |
| Move backward | S |
| Move left | A |
| Move right | D |
| Jump | Space |
| Look around | Mouse |
| Break block | Left-click |
| Place block | Right-click |
| Open/close inventory | E |
| Select hotbar slot | 1-9 |
| Pause/Menu | Escape |

**Note:** Click on the game screen to capture the mouse for looking around. Press Escape to release the mouse.

## Browser Compatibility

This application requires WebGL 2.0 support. It is compatible with:

- **Chrome** 56+ (recommended for best performance)
- **Firefox** 51+
- **Safari** 15+
- **Edge** 79+

To check if your browser supports WebGL 2.0, visit [get.webgl.org/webgl2](https://get.webgl.org/webgl2/).

## Tech Stack

- [React 18](https://react.dev/) - UI framework
- [React Three Fiber](https://docs.pmnd.rs/react-three-fiber) - React renderer for Three.js
- [Drei](https://github.com/pmndrs/drei) - Useful helpers for R3F
- [Cannon](https://github.com/pmndrs/use-cannon) - Physics engine integration
- [Zustand](https://github.com/pmndrs/zustand) - State management
- [simplex-noise](https://github.com/jwagner/simplex-noise.js) - Terrain generation
- [Vite](https://vitejs.dev/) - Build tool

## License

MIT
