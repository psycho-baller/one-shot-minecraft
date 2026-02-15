/**
 * @fileoverview Chunk generation logic for procedural terrain.
 * Provides functions to generate chunk block data using Simplex noise.
 */

import { CHUNK_SIZE, WORLD_HEIGHT, BlockType } from './constants';
import { createTerrainNoise } from './noise';

/**
 * The scale factor applied to world coordinates for noise sampling.
 * Larger values produce smoother, more gradual terrain changes.
 * Smaller values produce more frequent height variation.
 */
const NOISE_SCALE = 0.05;

/**
 * Minimum terrain height (base level).
 * The terrain surface will not go below this height.
 */
const MIN_HEIGHT = 8;

/**
 * Maximum terrain height variation above MIN_HEIGHT.
 * Surface height = MIN_HEIGHT + noise * HEIGHT_RANGE.
 */
const HEIGHT_RANGE = 8;

/**
 * Thickness of the dirt layer below the grass surface.
 * Blocks from (surfaceY - dirtThickness) to (surfaceY - 1) are dirt.
 */
const DIRT_THICKNESS = 3;

/**
 * Generates a 3D array of block types for a single chunk.
 *
 * The chunk coordinate system uses chunkX and chunkZ to identify which chunk
 * in the world grid is being generated. World coordinates are calculated as:
 * - worldX = chunkX * CHUNK_SIZE + localX
 * - worldZ = chunkZ * CHUNK_SIZE + localZ
 *
 * The returned array is indexed as [x][y][z] where:
 * - x ranges from 0 to CHUNK_SIZE - 1 (local chunk x-coordinate)
 * - y ranges from 0 to WORLD_HEIGHT - 1 (vertical height, 0 = bottom)
 * - z ranges from 0 to CHUNK_SIZE - 1 (local chunk z-coordinate)
 *
 * Terrain generation uses 2D Simplex noise for height variation:
 * - Surface height varies between MIN_HEIGHT and MIN_HEIGHT + HEIGHT_RANGE
 * - Top layer is GRASS, below that is DIRT (3 blocks), then STONE
 * - Everything above the surface is AIR
 *
 * The same seed will always produce identical terrain for the same chunk
 * coordinates, enabling reproducible world generation.
 *
 * @param chunkX - The chunk's X coordinate in the world grid.
 * @param chunkZ - The chunk's Z coordinate in the world grid.
 * @param seed - The seed value for deterministic noise generation.
 * @returns A 3D array [x][y][z] of BlockType values representing the chunk.
 *
 * @example
 * ```typescript
 * // Generate chunk at world position (1, 0, 2)
 * const chunkData = generateChunkData(1, 2, 12345);
 *
 * // Access block at local position (5, 10, 7)
 * const blockType = chunkData[5][10][7];
 * ```
 */
export function generateChunkData(
  chunkX: number,
  chunkZ: number,
  seed: number
): BlockType[][][] {
  // Create deterministic noise generator for this seed
  const noise = createTerrainNoise(seed);

  // Initialize 3D array with AIR blocks
  const chunkData: BlockType[][][] = [];

  for (let localX = 0; localX < CHUNK_SIZE; localX++) {
    // Create the x-slice (2D array for this x coordinate)
    const xSlice: BlockType[][] = [];

    for (let localY = 0; localY < WORLD_HEIGHT; localY++) {
      // Create the y-slice (1D array for this y coordinate at this x)
      const ySlice: BlockType[] = [];

      for (let localZ = 0; localZ < CHUNK_SIZE; localZ++) {
        // Convert local coordinates to world coordinates for noise sampling
        const worldX = chunkX * CHUNK_SIZE + localX;
        const worldZ = chunkZ * CHUNK_SIZE + localZ;

        // Sample noise for height at this (x, z) position
        const noiseValue = noise.heightAt(worldX * NOISE_SCALE, worldZ * NOISE_SCALE);

        // Calculate surface height: ranges from MIN_HEIGHT to MIN_HEIGHT + HEIGHT_RANGE
        const surfaceY = Math.floor(MIN_HEIGHT + noiseValue * HEIGHT_RANGE);

        // Determine block type based on vertical position relative to surface
        let blockType: BlockType;

        if (localY > surfaceY) {
          // Above surface: AIR
          blockType = BlockType.AIR;
        } else if (localY === surfaceY) {
          // At surface: GRASS
          blockType = BlockType.GRASS;
        } else if (localY >= surfaceY - DIRT_THICKNESS) {
          // Below surface but above stone: DIRT
          blockType = BlockType.DIRT;
        } else {
          // Deep underground: STONE
          blockType = BlockType.STONE;
        }

        ySlice.push(blockType);
      }

      xSlice.push(ySlice);
    }

    chunkData.push(xSlice);
  }

  return chunkData;
}
