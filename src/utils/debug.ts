/**
 * @fileoverview Development debugging utilities for Minecraft Browser Edition.
 *
 * All functions in this module are designed to run ONLY in development mode.
 * In production builds, these functions become no-ops and are tree-shaken away.
 *
 * @module utils/debug
 *
 * @example
 * ```typescript
 * import { logGameState, measureRenderTime } from './utils/debug';
 *
 * // Log current game state (only in dev)
 * logGameState();
 *
 * // Measure render performance
 * measureRenderTime(() => renderChunk(), 'renderChunk');
 * ```
 */

import { useGameStore } from '../store/gameStore';
import { useInventoryStore } from '../store/inventoryStore';

/**
 * Stores the last known player position for debugging purposes.
 * Updated externally by the Player component or other position-tracking code.
 */
let debugPlayerPosition: { x: number; y: number; z: number } = { x: 0, y: 0, z: 0 };

/**
 * FPS tracking state for performance monitoring.
 */
interface FPSTracker {
  /** Timestamp of the last frame */
  lastFrameTime: number;
  /** Frame count since last FPS calculation */
  frameCount: number;
  /** Current FPS value */
  fps: number;
}

const fpsTracker: FPSTracker = {
  lastFrameTime: 0,
  frameCount: 0,
  fps: 0,
};

/**
 * Updates the debug player position for logging purposes.
 * This should be called by the Player component each frame in development mode.
 *
 * @param x - Player X position in world coordinates.
 * @param y - Player Y position in world coordinates.
 * @param z - Player Z position in world coordinates.
 *
 * @example
 * ```typescript
 * // In Player.tsx, inside useFrame:
 * if (import.meta.env.DEV) {
 *   updateDebugPlayerPosition(position.current[0], position.current[1], position.current[2]);
 * }
 * ```
 */
export function updateDebugPlayerPosition(x: number, y: number, z: number): void {
  if (!import.meta.env.DEV) return;
  debugPlayerPosition = { x, y, z };
}

/**
 * Updates the FPS counter. Should be called once per frame.
 * Calculates FPS based on frame timing over time.
 *
 * @param timestamp - Current timestamp in milliseconds (typically from useFrame or requestAnimationFrame).
 *
 * @example
 * ```typescript
 * // In a component's useFrame hook:
 * useFrame(({ clock }) => {
 *   if (import.meta.env.DEV) {
 *     updateFPS(clock.getElapsedTime() * 1000);
 *   }
 * });
 * ```
 */
export function updateFPS(timestamp: number): void {
  if (!import.meta.env.DEV) return;

  fpsTracker.frameCount++;

  const elapsed = timestamp - fpsTracker.lastFrameTime;
  if (elapsed >= 1000) {
    fpsTracker.fps = Math.round((fpsTracker.frameCount * 1000) / elapsed);
    fpsTracker.frameCount = 0;
    fpsTracker.lastFrameTime = timestamp;
  }
}

/**
 * Logs the current game state to the console for debugging purposes.
 *
 * Outputs:
 * - Player position (if tracked via updateDebugPlayerPosition)
 * - Current FPS (if tracked via updateFPS)
 * - Number of loaded chunks
 * - Number of blocks in the world
 * - Inventory contents
 *
 * This function only executes in development mode. In production, it's a no-op.
 *
 * @example
 * ```typescript
 * // Log game state on a key press
 * if (keys.KeyF12) {
 *   logGameState();
 * }
 * ```
 */
export function logGameState(): void {
  if (!import.meta.env.DEV) return;

  const gameStore = useGameStore.getState();
  const inventoryStore = useInventoryStore.getState();

  const chunkCount = gameStore.chunks.size;
  const blockCount = gameStore.blocks.size;
  const isWorldInitialized = gameStore.isWorldInitialized;
  const worldSeed = gameStore.worldSeed;

  // Format inventory for display
  const inventorySummary = inventoryStore.slots
    .map((slot, index) => {
      if (slot && slot.count > 0) {
        const selected = index === inventoryStore.selectedSlot ? ' [SELECTED]' : '';
        return `${slot.type}(${slot.count})${selected}`;
      }
      return null;
    })
    .filter(Boolean)
    .join(', ');

  console.group('🎮 Game State Debug');
  console.log(`📍 Player Position: x=${debugPlayerPosition.x.toFixed(2)}, y=${debugPlayerPosition.y.toFixed(2)}, z=${debugPlayerPosition.z.toFixed(2)}`);
  console.log(`⚡ FPS: ${fpsTracker.fps}`);
  console.log(`🌍 World: initialized=${isWorldInitialized}, seed=${worldSeed}`);
  console.log(`🗺️  Chunks: ${chunkCount}`);
  console.log(`🧱 Blocks: ${blockCount}`);
  console.log(`📦 Inventory: ${inventorySummary || '(empty)'}`);
  console.groupEnd();
}

/**
 * Measures and logs the execution time of a callback function.
 * Useful for profiling render performance and identifying bottlenecks.
 *
 * The timing result is logged to the console with the provided label.
 * Only executes in development mode; in production, the callback runs
 * without timing overhead.
 *
 * @param callback - The function to execute and measure.
 * @param label - A descriptive label for the timing log.
 *
 * @example
 * ```typescript
 * // Measure chunk rendering performance
 * measureRenderTime(() => {
 *   generateChunkMesh(chunkData);
 * }, 'generateChunkMesh');
 *
 * // Measure state update
 * measureRenderTime(() => {
 *   updateAllBlocks(newBlocks);
 * }, 'updateAllBlocks');
 * ```
 */
export function measureRenderTime(callback: () => void, label: string): void {
  if (!import.meta.env.DEV) {
    callback();
    return;
  }

  const startTime = performance.now();
  callback();
  const endTime = performance.now();
  const duration = endTime - startTime;

  console.log(`⏱️  ${label}: ${duration.toFixed(3)}ms`);
}

/**
 * Creates a debug panel overlay for displaying real-time stats.
 *
 * Currently a placeholder that logs a message in development mode.
 * In the future, this could create a DOM overlay showing:
 * - FPS counter
 * - Memory usage
 * - Chunk loading status
 * - Player coordinates
 * - Render statistics
 *
 * This function only executes in development mode.
 *
 * @example
 * ```typescript
 * // In App.tsx during development
 * useEffect(() => {
 *   createDebugPanel();
 * }, []);
 * ```
 */
export function createDebugPanel(): void {
  if (!import.meta.env.DEV) return;

  console.log('🔧 Debug panel initialized. Use logGameState() for detailed state info.');
  // Future implementation: Create a DOM overlay with real-time stats
  // Could use document.createElement to add a fixed-position div
  // with FPS, position, chunk count, etc. updated via requestAnimationFrame
}

/**
 * Resets all debug state to initial values.
 * Useful when resetting the game or loading a new world.
 *
 * This function only executes in development mode.
 *
 * @example
 * ```typescript
 * // Reset debug state when loading a new world
 * resetDebugState();
 * ```
 */
export function resetDebugState(): void {
  if (!import.meta.env.DEV) return;

  debugPlayerPosition = { x: 0, y: 0, z: 0 };
  fpsTracker.lastFrameTime = 0;
  fpsTracker.frameCount = 0;
  fpsTracker.fps = 0;

  console.log('🔧 Debug state reset');
}

/**
 * Logs detailed information about a specific chunk.
 * Useful for debugging terrain generation issues.
 *
 * @param chunkX - The chunk X coordinate.
 * @param chunkZ - The chunk Z coordinate.
 *
 * @example
 * ```typescript
 * logChunkInfo(0, 0); // Log info about the origin chunk
 * ```
 */
export function logChunkInfo(chunkX: number, chunkZ: number): void {
  if (!import.meta.env.DEV) return;

  const gameStore = useGameStore.getState();
  const chunkKey = `${chunkX},${chunkZ}`;
  const chunk = gameStore.chunks.get(chunkKey);

  if (chunk) {
    console.group(`🗺️  Chunk [${chunkX}, ${chunkZ}]`);
    console.log(`🧱 Blocks: ${chunk.blocks.length}`);
    console.log(`📍 Position: (${chunk.chunkX}, ${chunk.chunkZ})`);
    console.groupEnd();
  } else {
    console.log(`🗺️  Chunk [${chunkX}, ${chunkZ}] not loaded`);
  }
}
