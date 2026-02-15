# Architecture Decisions

This document records the key architectural decisions made for Minecraft Browser Edition. Each decision includes the date, context, and rationale.

---

## 1. React Three Fiber for 3D Rendering

**Date:** 2025-01-15

**Decision:** Use React Three Fiber (R3F) instead of vanilla Three.js for all 3D rendering.

**Rationale:**
- **Declarative 3D:** R3F allows us to express 3D scenes as React components (`<mesh>`, `<boxGeometry>`), making the codebase more readable and maintainable than imperative Three.js.
- **React Ecosystem Integration:** R3F hooks (`useFrame`, `useThree`) integrate seamlessly with React's component lifecycle, enabling proper cleanup and state management.
- **Hot Module Replacement:** Vite's HMR works with R3F components, speeding up development iteration.
- **Drei Helpers:** The companion library `@react-three/drei` provides production-ready components (Sky, PointerLockControls, Stats) that would require significant effort to implement from scratch.
- **TypeScript Support:** R3F has excellent TypeScript definitions, aligning with our strict typing requirements.

**Alternatives Considered:**
- Vanilla Three.js: More control but requires manual lifecycle management and increases boilerplate.
- Babylon.js: Feature-rich but lacks React integration and would require a different architecture.

---

## 2. Zustand for State Management

**Date:** 2025-01-15

**Decision:** Use Zustand for global state management (world blocks, inventory, game settings).

**Rationale:**
- **Minimal Boilerplate:** Zustand requires no providers, reducers, or action creators. A store is created with a single `create()` call.
- **Performance:** Zustand uses selector-based subscriptions, preventing unnecessary re-renders when unrelated state changes.
- **TypeScript-First:** The API is designed with TypeScript in mind, providing excellent type inference without extra configuration.
- **No External Dependencies:** Zustand is tiny (~1KB gzipped) and has no peer dependencies, keeping bundle size minimal.
- **Simplicity Over XState:** The SPEC explicitly bans complex state machines. Zustand's simple model fits the game's needs without over-engineering.

**Alternatives Considered:**
- Redux: Too much boilerplate for a game with relatively simple state needs.
- React Context: Would require manual optimization and can cause unnecessary re-renders.
- Jotai/Recoil: Atomic state models are overkill for this use case.

---

## 3. Cannon Physics via @react-three/cannon

**Date:** 2025-01-15

**Decision:** Use `@react-three/cannon` for physics simulation (player body, ground collision, block collision).

**Rationale:**
- **Native R3F Integration:** The library provides React hooks (`useBox`, `useSphere`, `usePlane`) that integrate directly with R3F's render loop, avoiding manual physics stepping.
- **Declarative Physics Bodies:** Physics bodies are defined as components with props, matching R3F's declarative paradigm.
- **Sufficient Performance:** Cannon.js is optimized for real-time games and handles hundreds of collision objects efficiently—sufficient for our chunked voxel world.
- **First-Person Controller Support:** The physics engine handles player collision and grounding, essential for WASD movement and jumping.
- **Maintained Package:** `@react-three/cannon` is actively maintained and widely used in the R3F ecosystem.

**Alternatives Considered:**
- Ammo.js: More features but heavier and lacks R3F integration.
- Custom collision detection: Would require significant development effort and risk physics bugs.
- Rapier: Newer physics engine but R3F bindings are less mature.

---

## 4. Instanced Meshes for Block Rendering

**Date:** 2025-01-15

**Decision:** Use `<instancedMesh>` for rendering blocks instead of individual `<mesh>` components per block.

**Rationale:**
- **Performance Critical:** A single chunk contains 16×16×64 = 16,384 blocks. Rendering each as a separate mesh would create thousands of draw calls, destroying frame rate.
- **Single Draw Call:** Instanced meshes render all instances of the same geometry in a single draw call, reducing GPU overhead dramatically.
- **Memory Efficiency:** One geometry and material shared across all instances, with per-instance matrices for position/rotation/scale.
- **Dynamic Updates:** Instances can be updated individually when blocks are placed or removed, without recreating the entire mesh.
- **Browser Compatibility:** Instanced rendering is well-supported in WebGL 2.0, meeting our browser requirements.

**Trade-offs:**
- More complex setup than individual meshes.
- Requires manual matrix calculations for instance transforms.
- All instances share the same material (solved by using multiple instanced meshes per block type).

---

## 5. Simplex Noise for Terrain Generation

**Date:** 2025-01-15

**Decision:** Use the `simplex-noise` library for procedural terrain height and feature generation.

**Rationale:**
- **Natural-Looking Terrain:** Simplex noise produces coherent, organic-looking patterns that mimic natural landscapes—rolling hills, valleys, and mountains.
- **Deterministic Generation:** Given the same seed, Simplex noise produces identical output, enabling chunk regeneration without storing all terrain data.
- **Performance:** Simplex noise is O(n) for n dimensions and faster than Perlin noise for 3D calculations.
- **No Artifacts:** Unlike classic Perlin noise, Simplex noise doesn't produce visible grid-aligned artifacts.
- **Small Dependency:** The `simplex-noise` package is lightweight and has no dependencies.

**Implementation Details:**
- 2D noise for base terrain height.
- Multiple octaves for terrain detail (mountains vs hills).
- 3D noise could be used for cave generation in future enhancements.

---

## 6. Chunk-Based World Generation

**Date:** 2025-01-15

**Decision:** Divide the world into fixed-size chunks (16×16 blocks horizontal, variable height) for generation, storage, and rendering.

**Rationale:**
- **Memory Management:** Loading the entire world at once would exhaust browser memory. Chunks enable on-demand loading and unloading.
- **Frustum Culling:** Entire chunks outside the camera view can be skipped during rendering, improving performance.
- **Incremental Generation:** New chunks are generated as the player explores, providing an "infinite" feel without infinite memory usage.
- **Update Isolation:** Block changes (breaking/placing) only require updating the affected chunk, not the entire world.
- **Parallel Processing:** Chunk generation can be parallelized using Web Workers in future optimizations.

**Chunk Configuration:**
- Horizontal size: 16×16 blocks (Minecraft standard).
- Vertical extent: 0 to 64 blocks (configurable).
- Render distance: Initially fixed to a small number of chunks around the player.

---

## 7. Client-Side Only Architecture (No Server)

**Date:** 2025-01-15

**Decision:** The game runs entirely in the browser with no backend server or external services.

**Rationale:**
- **SPEC Requirement:** The specification explicitly requires "no backend server, no database" and "fully client-side, works offline after initial load."
- **Simplified Deployment:** A static file server is sufficient for hosting; no server infrastructure or maintenance required.
- **Instant Play:** No login, no matchmaking, no loading screens—just open the page and play.
- **Offline Capability:** After initial load, the game can work offline using service worker caching (future enhancement).
- **Zero Latency:** All game logic runs locally, eliminating network lag.
- **Reduced Complexity:** No networking code, no synchronization issues, no cheat prevention concerns.

**Trade-offs:**
- No multiplayer capability (explicitly out of scope per SPEC).
- No persistent world storage by default (LocalStorage can be used for save/load as a nice-to-have).
- No server-side authority for game state (acceptable for single-player).

**Future Consideration:** Save/Load functionality using LocalStorage or IndexedDB for persistence between sessions (listed as "Nice to Have" in SPEC).

---

## Summary Table

| Decision | Technology | Primary Rationale |
|----------|-----------|-------------------|
| 3D Rendering | React Three Fiber | Declarative 3D, React ecosystem, Drei helpers |
| State Management | Zustand | Minimal boilerplate, TypeScript-first, performant |
| Physics | @react-three/cannon | Native R3F integration, declarative bodies |
| Block Rendering | Instanced Meshes | Performance for thousands of blocks |
| Terrain Generation | Simplex Noise | Natural variation, deterministic, fast |
| World Organization | Chunks | Memory management, culling, incremental generation |
| Architecture | Client-Side Only | SPEC requirement, simplified deployment |

---

## References

- [React Three Fiber Documentation](https://docs.pmnd.rs/react-three-fiber)
- [Zustand GitHub](https://github.com/pmndrs/zustand)
- [Cannon.js Documentation](https://schteppe.github.io/cannon.js/docs/)
- [Simplex Noise Algorithm](https://en.wikipedia.org/wiki/Simplex_noise)
- [WebGL Instanced Rendering](https://webgl2fundamentals.org/webgl/lessons/webgl-instanced-drawing.html)
