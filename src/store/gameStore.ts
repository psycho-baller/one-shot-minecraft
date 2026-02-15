import { create } from 'zustand';
import { generateChunkTerrain } from '../utils/chunkGenerator';

/**
 * Represents a single block in the world.
 */
export interface Block {
  /** Block position on the X axis */
  x: number;
  /** Block position on the Y axis */
  y: number;
  /** Block position on the Z axis */
  z: number;
  /** Block type identifier */
  type: string;
}

/**
 * Key for a block position in the world map.
 * Format: "x,y,z"
 */
export type BlockKey = string;

/**
 * Represents a chunk's terrain data.
 */
export interface ChunkData {
  /** Chunk X coordinate (in chunk space) */
  chunkX: number;
  /** Chunk Z coordinate (in chunk space) */
  chunkZ: number;
  /** Blocks in this chunk */
  blocks: Block[];
}

/**
 * Key for identifying a chunk.
 * Format: "chunkX,chunkZ"
 */
export type ChunkKey = string;

/**
 * Creates a block key from coordinates.
 * @param x - X coordinate
 * @param y - Y coordinate
 * @param z - Z coordinate
 * @returns Block key string
 */
export function createBlockKey(x: number, y: number, z: number): BlockKey {
  return `${x},${y},${z}`;
}

/**
 * Creates a chunk key from chunk coordinates.
 * @param chunkX - Chunk X coordinate
 * @param chunkZ - Chunk Z coordinate
 * @returns Chunk key string
 */
export function createChunkKey(chunkX: number, chunkZ: number): ChunkKey {
  return `${chunkX},${chunkZ}`;
}

/**
 * Generates a random seed for world generation.
 * Uses crypto.getRandomValues if available, otherwise falls back to Date.now().
 * @returns A numeric seed for deterministic world generation.
 *
 * @example
 * ```typescript
 * const seed = generateSeed();
 * console.log(seed); // e.g., 1234567890123
 * ```
 */
export function generateSeed(): number {
  // Try to use crypto for better randomness
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const array = new Uint32Array(2);
    crypto.getRandomValues(array);
    // Combine two 32-bit values into a 53-bit safe integer
    // Uint32Array values are always defined after getRandomValues
    const high = array[0] ?? 0;
    const low = array[1] ?? 0;
    return high * 0x100000000 + low;
  }
  // Fallback to Date.now() with some entropy
  return Date.now() * (1 + Math.random());
}

/**
 * Game store state interface.
 */
export interface GameStore {
  /** Map of block keys to block data */
  blocks: Map<BlockKey, Block>;
  /** Map of chunk keys to chunk data */
  chunks: Map<ChunkKey, ChunkData>;
  /** Current world seed for terrain generation */
  worldSeed: number | null;
  /** Whether the world has been initialized */
  isWorldInitialized: boolean;

  /** Add a block to the world */
  addBlock: (block: Block) => void;
  /** Remove a block from the world */
  removeBlock: (x: number, y: number, z: number) => void;
  /** Get a block at the specified position */
  getBlock: (x: number, y: number, z: number) => Block | undefined;
  /** Clear all blocks from the world */
  clearBlocks: () => void;
  /** Initialize the world with a seed and generate initial chunks */
  initializeWorld: (seed?: number) => void;
  /** Generate terrain for a specific chunk using the world seed */
  generateChunk: (chunkX: number, chunkZ: number) => ChunkData;
  /** Get chunk data for a specific chunk */
  getChunk: (chunkX: number, chunkZ: number) => ChunkData | undefined;
  /** Set the world seed */
  setWorldSeed: (seed: number) => void;
  /** Reset the world state */
  resetWorld: () => void;
}

/**
 * Zustand store for game world state.
 * Manages block positions, types, world seed, and chunk generation.
 */
export const useGameStore = create<GameStore>((set, get) => ({
  blocks: new Map<BlockKey, Block>(),
  chunks: new Map<ChunkKey, ChunkData>(),
  worldSeed: null,
  isWorldInitialized: false,

  addBlock: (block: Block): void => {
    set((state) => {
      const newBlocks = new Map(state.blocks);
      newBlocks.set(createBlockKey(block.x, block.y, block.z), block);
      return { blocks: newBlocks };
    });
  },

  removeBlock: (x: number, y: number, z: number): void => {
    set((state) => {
      const newBlocks = new Map(state.blocks);
      newBlocks.delete(createBlockKey(x, y, z));
      return { blocks: newBlocks };
    });
  },

  getBlock: (x: number, y: number, z: number): Block | undefined => {
    return get().blocks.get(createBlockKey(x, y, z));
  },

  clearBlocks: (): void => {
    set({ blocks: new Map<BlockKey, Block>() });
  },

  setWorldSeed: (seed: number): void => {
    set({ worldSeed: seed });
  },

  initializeWorld: (seed?: number): void => {
    // Generate or use provided seed
    const worldSeed = seed !== undefined ? seed : generateSeed();

    // Clear existing world data
    const newBlocks = new Map<BlockKey, Block>();
    const newChunks = new Map<ChunkKey, ChunkData>();

    // Generate initial chunks (around origin: -1 to 1 in both X and Z)
    const initialChunkRange = 1;
    for (let chunkX = -initialChunkRange; chunkX <= initialChunkRange; chunkX++) {
      for (let chunkZ = -initialChunkRange; chunkZ <= initialChunkRange; chunkZ++) {
        const chunkData = generateChunkTerrain(chunkX, chunkZ, worldSeed);
        newChunks.set(createChunkKey(chunkX, chunkZ), {
          chunkX,
          chunkZ,
          blocks: chunkData.blocks,
        });

        // Add all blocks from chunk to world blocks map
        for (const block of chunkData.blocks) {
          newBlocks.set(createBlockKey(block.x, block.y, block.z), block);
        }
      }
    }

    set({
      worldSeed,
      blocks: newBlocks,
      chunks: newChunks,
      isWorldInitialized: true,
    });
  },

  generateChunk: (chunkX: number, chunkZ: number): ChunkData => {
    const state = get();
    const seed = state.worldSeed;

    if (seed === null) {
      throw new Error('Cannot generate chunk: world seed not set. Call initializeWorld() first.');
    }

    // Check if chunk already exists
    const existingChunk = state.chunks.get(createChunkKey(chunkX, chunkZ));
    if (existingChunk) {
      return existingChunk;
    }

    // Generate new chunk using the world seed
    const generatedChunk = generateChunkTerrain(chunkX, chunkZ, seed);
    const chunkData: ChunkData = {
      chunkX,
      chunkZ,
      blocks: generatedChunk.blocks,
    };

    // Add chunk and its blocks to the store
    set((currentState) => {
      const newChunks = new Map(currentState.chunks);
      const newBlocks = new Map(currentState.blocks);

      newChunks.set(createChunkKey(chunkX, chunkZ), chunkData);

      for (const block of chunkData.blocks) {
        newBlocks.set(createBlockKey(block.x, block.y, block.z), block);
      }

      return { chunks: newChunks, blocks: newBlocks };
    });

    return chunkData;
  },

  getChunk: (chunkX: number, chunkZ: number): ChunkData | undefined => {
    return get().chunks.get(createChunkKey(chunkX, chunkZ));
  },

  resetWorld: (): void => {
    set({
      blocks: new Map<BlockKey, Block>(),
      chunks: new Map<ChunkKey, ChunkData>(),
      worldSeed: null,
      isWorldInitialized: false,
    });
  },
}));
