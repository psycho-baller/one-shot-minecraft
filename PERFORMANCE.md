# Performance Optimization Strategies

This document describes the optimization strategies employed in Minecraft Browser Edition to achieve smooth gameplay in the browser environment.

## Target Metrics

| Metric | Target | Rationale |
|--------|--------|-----------|
| Frame Rate | 30+ FPS | Minimum for smooth gameplay; target is 60 FPS on standard hardware |
| Frame Time | <33ms | Corresponds to 30 FPS; <16ms for 60 FPS target |
| Memory Usage | <500MB | Keeps the game playable on devices with limited RAM |
| Initial Load | <5s | Fast time-to-play for better user experience |
| Input Latency | <50ms | Responsive movement and interactions |

---

## 1. Instanced Meshes for Block Rendering

### Strategy

Use `<instancedMesh>` for rendering blocks instead of individual `<mesh>` components per block.

### Rationale

A single chunk contains 16×16×32 = 8,192 blocks. Rendering each as a separate mesh would create thousands of draw calls, destroying frame rate. Instanced meshes render all instances of the same geometry in a single draw call, reducing GPU overhead dramatically.

### Implementation Details

- **Single Draw Call**: All blocks of the same type share one geometry and material, with per-instance matrices for position/rotation/scale.
- **Dynamic Updates**: Instances can be updated individually when blocks are placed or removed, without recreating the entire mesh.
- **Multiple Instanced Meshes**: One instanced mesh per block type (grass, dirt, stone, etc.) to allow different materials while still minimizing draw calls.

### Trade-offs

- More complex setup than individual meshes.
- Requires manual matrix calculations for instance transforms.
- All instances within a mesh share the same material.

### Performance Impact

| Approach | Draw Calls (1 chunk) | Memory |
|----------|---------------------|--------|
| Individual meshes | ~8,000 | High (per-mesh overhead) |
| Instanced meshes | ~8 (one per block type) | Low (shared geometry) |

---

## 2. Chunk-Based Generation

### Strategy

Divide the world into fixed-size chunks (16×16 blocks horizontal, 32 blocks vertical) for generation, storage, and rendering.

### Rationale

Loading the entire world at once would exhaust browser memory. Chunks enable on-demand loading/unloading and provide natural boundaries for culling and updates.

### Implementation Details

- **Chunk Size**: 16×16×32 blocks (defined in `CHUNK_SIZE` and `WORLD_HEIGHT` constants).
- **Render Distance**: 4 chunks in each direction (configurable via `RENDER_DISTANCE`).
- **Deterministic Generation**: Same seed produces identical terrain, enabling chunk regeneration without persistent storage.
- **Incremental Loading**: New chunks are generated as the player explores.

### Trade-offs

- Visible chunk boundaries during generation (can be mitigated with fade-in effects).
- Memory spikes when generating multiple chunks simultaneously.
- Requires chunk coordinate mapping for block lookups.

### Performance Impact

| Metric | Without Chunks | With Chunks |
|--------|---------------|-------------|
| Memory | O(world size) | O(visible chunks) |
| Generation time | Blocking | Incremental |
| Update granularity | Entire world | Single chunk |

---

## 3. Frustum Culling

### Strategy

Leverage React Three Fiber's automatic frustum culling to skip rendering objects outside the camera's view.

### Rationale

The camera only sees a fraction of the world at any time. Frustum culling ensures GPU resources are not wasted rendering invisible geometry.

### Implementation Details

- **Automatic Handling**: R3F/Three.js automatically performs frustum culling for all mesh objects.
- **Chunk-Level Culling**: Entire chunks outside the view frustum can be skipped during rendering.
- **No Manual Code Required**: The optimization is automatic when using standard R3F components.

### Trade-offs

- Culling calculation adds CPU overhead per frame (typically negligible).
- Objects partially in view still render fully.

### Performance Impact

- Reduction in draw calls proportional to off-screen content.
- Most impactful in large worlds where the player sees a small fraction of the total blocks.

---

## 4. Texture Caching

### Strategy

Cache generated textures to avoid recreating them on each request.

### Rationale

Creating textures (especially from canvas or loaded images) is expensive. Each block type should have exactly one texture instance shared across all blocks of that type.

### Implementation Details

- **Cache Structure**: A `Map<BlockType, THREE.Texture>` stores cached textures.
- **Lazy Creation**: Textures are created on first request and cached for subsequent use.
- **Canvas-Based Generation**: Textures are generated from canvas elements, allowing future upgrades to PNG-based textures without changing consumers.

```typescript
const textureCache: Map<number, THREE.Texture> = new Map();

export function getTexture(blockType: BlockType): THREE.Texture {
  const cachedTexture = textureCache.get(blockType);
  if (cachedTexture !== undefined) {
    return cachedTexture;
  }
  const newTexture = createBlockTexture(blockType);
  textureCache.set(blockType, newTexture);
  return newTexture;
}
```

### Trade-offs

- Memory usage increases with the number of block types (acceptable given limited block types).
- Cache invalidation is not implemented (not needed for static textures).

### Performance Impact

| Scenario | Without Cache | With Cache |
|----------|--------------|------------|
| First texture request | Same | Same |
| Subsequent requests | Full creation cost | O(1) lookup |
| Memory per block type | N/A | One texture object |

---

## 5. Physics Body Optimization

### Strategy

Minimize the number of physics bodies and optimize their configuration.

### Rationale

Physics calculations are CPU-intensive. A naive approach would create a physics body for every block, which is prohibitively expensive.

### Implementation Details

- **Player Body Only**: The player uses a single sphere physics body (`useSphere`) for movement and collision.
- **Block Collision**: Blocks are not physics bodies by default. Collision detection uses raycasting instead.
- **Optimized Player Body**:
  - `fixedRotation: true` prevents unnecessary rotation calculations.
  - `linearDamping: 0.9` reduces jitter and provides natural deceleration.
  - `mass: 80` provides stable physics behavior.

### Trade-offs

- No block-to-block physics (blocks don't fall, push each other, etc.).
- Player collision with blocks requires custom raycasting logic.

### Performance Impact

| Approach | Physics Bodies | CPU Cost |
|----------|---------------|----------|
| Per-block bodies | ~8,000 per chunk | Extremely high |
| Player-only body | 1 | Minimal |

---

## 6. React Optimization Techniques

### Strategy

Use React's optimization features to prevent unnecessary re-renders and computations.

### Rationale

React's default behavior re-renders components when their parent re-renders. For a game running at 30+ FPS, this can cause significant overhead.

### Implementation Details

- **`useMemo` for Computed Values**: The keyboard hook memoizes the keys object to prevent unnecessary re-renders in consumers.
- **`useRef` for Mutable Values**: Time tracking and animation state use refs to avoid triggering re-renders.
- **`useCallback` for Event Handlers**: Prevents recreation of handler functions on every render.
- **Component Structure**: Static UI elements (crosshair, HUD background) are pure components that rarely re-render.

```typescript
// Example from useKeyboard.ts
const keys = useMemo<Record<string, boolean>>(() => {
  const result: Record<string, boolean> = {};
  pressedKeys.forEach((code) => {
    result[code] = true;
  });
  return result;
}, [pressedKeys]);
```

### Trade-offs

- Increased code complexity for memoization logic.
- Risk of stale closures if dependencies are not properly declared.
- Memoization has its own overhead; not beneficial for cheap computations.

### Performance Impact

- Prevents cascading re-renders in the component tree.
- Critical for maintaining consistent frame rate during gameplay.

---

## 7. Development-Only Performance Monitoring

### Strategy

Include performance monitoring tools only in development builds.

### Rationale

FPS counters and stats displays add overhead. They should only be present during development, not in production builds.

### Implementation Details

```typescript
export function FPSCounter(): React.ReactElement | null {
  if (import.meta.env.PROD) {
    return null;
  }
  return <Stats />;
}
```

- Uses Vite's `import.meta.env.PROD` to detect production mode.
- Returns `null` in production, ensuring zero overhead.
- Uses Drei's `<Stats>` component for in-engine FPS display.

### Trade-offs

- No runtime performance monitoring in production.
- Users cannot see FPS if they report performance issues.

### Performance Impact

| Build | Component | Overhead |
|-------|-----------|----------|
| Development | `<Stats />` | ~0.5ms/frame |
| Production | `null` | 0ms |

---

## Browser Performance Considerations

### WebGL 2.0 Requirements

The game requires WebGL 2.0 support for instanced rendering. This is available in all modern browsers (Chrome 56+, Firefox 51+, Safari 15+, Edge 79+).

### Memory Management

- **Texture Disposal**: Textures are cached for the session lifetime; no explicit disposal needed for this use case.
- **Geometry Disposal**: Instanced meshes share geometry; disposal happens automatically on component unmount via R3F.
- **Event Listeners**: All hooks properly clean up event listeners on unmount to prevent memory leaks.

### Garbage Collection

- **Object Pooling**: Vector3 objects are reused via `useRef` in the player component to avoid creating new objects each frame.
- **Avoid Per-Frame Allocations**: Critical paths (movement loop, physics update) avoid creating new objects.

### Mobile Considerations

While the SPEC targets desktop browsers, these optimizations also benefit mobile:
- Instanced rendering reduces GPU load.
- Chunk-based generation limits memory usage.
- Touch controls would require additional implementation.

---

## Future Optimization Opportunities

1. **Web Workers for Terrain Generation**: Move chunk generation to a background thread to prevent frame drops during exploration.
2. **Greedy Meshing**: Combine adjacent faces of the same block type into larger quads, reducing geometry complexity.
3. **Level of Detail (LOD)**: Render distant chunks with simplified geometry.
4. **Texture Atlases**: Combine all block textures into a single atlas to reduce texture binding overhead.
5. **Occlusion Culling**: Skip rendering chunks that are completely obscured by closer chunks.

---

## Monitoring Performance

During development, use the built-in FPS counter to monitor performance:

1. Run `npm start` to launch the development server.
2. Open the browser dev tools (F12).
3. The FPS counter appears in the top-left corner (development only).
4. Target: Maintain 30+ FPS while moving through the world.

For production builds, use browser performance profiling tools:
- Chrome DevTools > Performance tab
- Firefox Profiler
- Record a profile while playing to identify bottlenecks.
