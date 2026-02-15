import { CHUNK_SIZE } from './constants';

/**
 * Result of converting a world position to chunk coordinates.
 */
interface ChunkCoordResult {
  /** The chunk's X coordinate in chunk space. */
  chunkX: number;
  /** The chunk's Z coordinate in chunk space. */
  chunkZ: number;
  /** The local X position within the chunk (0 to CHUNK_SIZE - 1). */
  localX: number;
  /** The local Z position within the chunk (0 to CHUNK_SIZE - 1). */
  localZ: number;
}

/**
 * Result of converting chunk coordinates to world position.
 */
interface ChunkWorldPosition {
  /** The world X coordinate of the chunk's origin (north-west corner). */
  startX: number;
  /** The world Z coordinate of the chunk's origin (north-west corner). */
  startZ: number;
}

/**
 * Converts a world position to chunk coordinates and local position within the chunk.
 *
 * The world is divided into chunks of CHUNK_SIZE x CHUNK_SIZE blocks. This function
 * determines which chunk a given world position falls into, and the local coordinates
 * within that chunk.
 *
 * @param x - The world X coordinate.
 * @param z - The world Z coordinate.
 * @returns An object containing chunk coordinates (chunkX, chunkZ) and local
 *          coordinates within the chunk (localX, localZ).
 *
 * @example
 * // Position (17, 5) with CHUNK_SIZE = 16
 * worldToChunkCoord(17, 5); // { chunkX: 1, chunkZ: 0, localX: 1, localZ: 5 }
 *
 * @example
 * // Negative coordinates are handled correctly
 * worldToChunkCoord(-1, -17); // { chunkX: -1, chunkZ: -2, localX: 15, localZ: 15 }
 */
export function worldToChunkCoord(
  x: number,
  z: number
): ChunkCoordResult {
  const chunkX = Math.floor(x / CHUNK_SIZE);
  const chunkZ = Math.floor(z / CHUNK_SIZE);
  const localX = x - chunkX * CHUNK_SIZE;
  const localZ = z - chunkZ * CHUNK_SIZE;

  return { chunkX, chunkZ, localX, localZ };
}

/**
 * Returns the world position of a chunk's origin (north-west corner).
 *
 * The origin of a chunk is its minimum X and Z coordinates. For chunk (0, 0),
 * the origin is at world position (0, 0). For chunk (1, 0), the origin is at
 * (CHUNK_SIZE, 0), and so on.
 *
 * @param chunkX - The chunk's X coordinate in chunk space.
 * @param chunkZ - The chunk's Z coordinate in chunk space.
 * @returns An object containing the world coordinates (startX, startZ) of the
 *          chunk's origin.
 *
 * @example
 * // Get origin of chunk (2, -1) with CHUNK_SIZE = 16
 * chunkCoordToWorld(2, -1); // { startX: 32, startZ: -16 }
 */
export function chunkCoordToWorld(
  chunkX: number,
  chunkZ: number
): ChunkWorldPosition {
  const startX = chunkX * CHUNK_SIZE;
  const startZ = chunkZ * CHUNK_SIZE;

  return { startX, startZ };
}

/**
 * Generates a unique string key for a chunk based on its coordinates.
 *
 * The key is formatted as 'chunkX,chunkZ' and can be used as a Map key or
 * object property for efficient chunk lookups.
 *
 * @param chunkX - The chunk's X coordinate in chunk space.
 * @param chunkZ - The chunk's Z coordinate in chunk space.
 * @returns A unique string key for the chunk.
 *
 * @example
 * getChunkKey(5, -3); // '5,-3'
 * getChunkKey(0, 0); // '0,0'
 */
export function getChunkKey(chunkX: number, chunkZ: number): string {
  return `${chunkX},${chunkZ}`;
}
