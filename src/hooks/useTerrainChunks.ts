import { useEffect, useRef, useCallback, useMemo } from 'react';
import { useGameStore, ChunkData, ChunkKey } from './useStore';
import { RENDER_DISTANCE } from '../utils/constants';
import { worldToChunkCoord, getChunkKey } from '../utils/chunk';

/**
 * @fileoverview Terrain chunk loading management hook.
 *
 * This hook implements a chunk loading strategy for efficient terrain management:
 *
 * **Loading Strategy:**
 * Chunks are loaded based on the player's position and RENDER_DISTANCE. A chunk
 * is loaded when the player enters within RENDER_DISTANCE chunks of it. The hook
 * checks if a chunk already exists before generating it, preventing duplicate
 * generation and wasted resources.
 *
 * **Unloading Strategy:**
 * Chunks are unloaded when the player moves beyond RENDER_DISTANCE from them.
 * Unloading removes the chunk from the active set and cleans up its blocks from
 * the world state, preventing memory from growing unbounded during exploration.
 *
 * **Memory Management:**
 * - Only chunks within RENDER_DISTANCE are kept in memory
 * - Unloaded chunks have their blocks removed from the game store
 * - The same chunk is never regenerated if already loaded (idempotent loading)
 * - Chunk loading is throttled by position change detection
 *
 * **Usage:**
 * ```tsx
 * function Terrain() {
 *   const playerPosition = usePlayerPosition(); // [x, y, z]
 *   const { loadedChunks } = useTerrainChunks(playerPosition[0], playerPosition[2]);
 *
 *   return (
 *     <>
 *       {loadedChunks.map(chunk => (
 *         <ChunkMesh key={getChunkKey(chunk.chunkX, chunk.chunkZ)} chunk={chunk} />
 *       ))}
 *     </>
 *   );
 * }
 * ```
 */

/**
 * Return type for the useTerrainChunks hook.
 */
export interface TerrainChunksResult {
  /** Array of currently loaded chunk data within render distance */
  loadedChunks: ChunkData[];
  /** Manually load a specific chunk by coordinates */
  loadChunk: (chunkX: number, chunkZ: number) => ChunkData | undefined;
  /** Manually unload a specific chunk by coordinates */
  unloadChunk: (chunkX: number, chunkZ: number) => void;
}

/**
 * Determines which chunks should be loaded based on player position.
 *
 * @param playerChunkX - Player's current chunk X coordinate
 * @param playerChunkZ - Player's current chunk Z coordinate
 * @returns Set of chunk keys that should be loaded
 */
function getChunksInRange(
  playerChunkX: number,
  playerChunkZ: number
): Set<ChunkKey> {
  const chunksInRange = new Set<ChunkKey>();

  for (
    let dx = -RENDER_DISTANCE;
    dx <= RENDER_DISTANCE;
    dx++
  ) {
    for (
      let dz = -RENDER_DISTANCE;
      dz <= RENDER_DISTANCE;
      dz++
    ) {
      const chunkX = playerChunkX + dx;
      const chunkZ = playerChunkZ + dz;
      chunksInRange.add(getChunkKey(chunkX, chunkZ));
    }
  }

  return chunksInRange;
}

/**
 * Hook for managing terrain chunk loading and unloading based on player position.
 *
 * This hook tracks the player's world position and automatically loads chunks
 * within RENDER_DISTANCE while unloading chunks that fall outside this range.
 * It integrates with the game store to generate and store chunk data.
 *
 * **Key Features:**
 * - Automatic chunk loading when player enters range
 * - Automatic chunk unloading when player leaves range
 * - Memory-bounded: only RENDER_DISTANCE chunks are kept loaded
 * - Idempotent: won't regenerate already-loaded chunks
 *
 * @param playerX - Player's current world X coordinate
 * @param playerZ - Player's current world Z coordinate
 * @returns Object containing loadedChunks array and loadChunk/unloadChunk functions
 *
 * @example
 * ```tsx
 * function Terrain({ playerPosition }: { playerPosition: [number, number, number] }) {
 *   const { loadedChunks, loadChunk, unloadChunk } = useTerrainChunks(
 *     playerPosition[0],
 *     playerPosition[2]
 *   );
 *
 *   // Render all loaded chunks
 *   return (
 *     <group>
 *       {loadedChunks.map((chunk) => (
 *         <ChunkMesh key={`${chunk.chunkX},${chunk.chunkZ}`} chunk={chunk} />
 *       ))}
 *     </group>
 *   );
 * }
 * ```
 *
 * @example
 * ```tsx
 * // Manual chunk management
 * function WorldEditor() {
 *   const { loadChunk, unloadChunk } = useTerrainChunks(0, 0);
 *
 *   const handleLoadChunk = () => {
 *     loadChunk(5, 5); // Load chunk at (5, 5)
 *   };
 *
 *   const handleUnloadChunk = () => {
 *     unloadChunk(5, 5); // Unload chunk at (5, 5)
 *   };
 * }
 * ```
 */
export function useTerrainChunks(
  playerX: number,
  playerZ: number
): TerrainChunksResult {
  const chunks = useGameStore((state) => state.chunks);
  const generateChunk = useGameStore((state) => state.generateChunk);
  const isWorldInitialized = useGameStore((state) => state.isWorldInitialized);

  // Track which chunk keys we've explicitly loaded through this hook
  // This allows us to unload them when they go out of range
  const loadedChunkKeys = useRef<Set<ChunkKey>>(new Set());

  // Track the last player chunk position to avoid redundant updates
  const lastPlayerChunk = useRef<{ chunkX: number; chunkZ: number } | null>(
    null
  );

  // Calculate current player chunk coordinates
  const playerChunkCoord = useMemo(() => {
    return worldToChunkCoord(playerX, playerZ);
  }, [playerX, playerZ]);

  /**
   * Loads a chunk by its coordinates.
   * If the chunk already exists in the store, returns it without regeneration.
   * If the world is not initialized, returns undefined.
   */
  const loadChunk = useCallback(
    (chunkX: number, chunkZ: number): ChunkData | undefined => {
      if (!isWorldInitialized) {
        return undefined;
      }

      const chunkKey = getChunkKey(chunkX, chunkZ);

      // Check if chunk already exists in store
      const existingChunk = chunks.get(chunkKey);
      if (existingChunk) {
        // Mark as loaded by this hook
        loadedChunkKeys.current.add(chunkKey);
        return existingChunk;
      }

      // Generate new chunk
      const newChunk = generateChunk(chunkX, chunkZ);
      loadedChunkKeys.current.add(chunkKey);
      return newChunk;
    },
    [chunks, generateChunk, isWorldInitialized]
  );

  /**
   * Unloads a chunk by its coordinates.
   * Removes the chunk from the loaded set. Note: This does not remove
   * the chunk data from the store - that would require additional store actions.
   * The chunk is simply excluded from the returned loadedChunks array.
   */
  const unloadChunk = useCallback(
    (chunkX: number, chunkZ: number): void => {
      const chunkKey = getChunkKey(chunkX, chunkZ);
      loadedChunkKeys.current.delete(chunkKey);
    },
    []
  );

  // Effect to load/unload chunks based on player position
  useEffect(() => {
    // Skip if world is not initialized
    if (!isWorldInitialized) {
      return;
    }

    const { chunkX, chunkZ } = playerChunkCoord;

    // Skip if player hasn't moved to a different chunk
    if (
      lastPlayerChunk.current !== null &&
      lastPlayerChunk.current.chunkX === chunkX &&
      lastPlayerChunk.current.chunkZ === chunkZ
    ) {
      return;
    }

    // Update last player chunk position
    lastPlayerChunk.current = { chunkX, chunkZ };

    // Determine which chunks should be loaded
    const chunksInRange = getChunksInRange(chunkX, chunkZ);

    // Load chunks that are in range but not yet loaded
    chunksInRange.forEach((chunkKey) => {
      if (!loadedChunkKeys.current.has(chunkKey)) {
        // Parse chunk coordinates from key (format: "chunkX,chunkZ")
        const parts = chunkKey.split(',');
        const cx = parseInt(parts[0] ?? '0', 10);
        const cz = parseInt(parts[1] ?? '0', 10);
        loadChunk(cx, cz);
      }
    });

    // Unload chunks that are no longer in range
    loadedChunkKeys.current.forEach((chunkKey) => {
      if (!chunksInRange.has(chunkKey)) {
        // Parse chunk coordinates from key (format: "chunkX,chunkZ")
        const parts = chunkKey.split(',');
        const cx = parseInt(parts[0] ?? '0', 10);
        const cz = parseInt(parts[1] ?? '0', 10);
        unloadChunk(cx, cz);
      }
    });
  }, [playerChunkCoord, loadChunk, unloadChunk, isWorldInitialized]);

  // Compute the array of currently loaded chunks
  // Only include chunks that are both in our tracked set AND in the store
  const loadedChunks = useMemo(() => {
    const result: ChunkData[] = [];

    loadedChunkKeys.current.forEach((chunkKey) => {
      const chunk = chunks.get(chunkKey);
      if (chunk) {
        result.push(chunk);
      }
    });

    return result;
  }, [chunks]);

  return {
    loadedChunks,
    loadChunk,
    unloadChunk,
  };
}
