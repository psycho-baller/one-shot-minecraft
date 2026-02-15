/**
 * @fileoverview Chunk terrain generation utilities.
 * Provides deterministic terrain generation based on world seed.
 */

import { createTerrainNoise } from './noise';
import { CHUNK_SIZE, WORLD_HEIGHT, BlockType } from './constants';

/**
 * Represents a single block in the world.
 */
export interface GeneratedBlock {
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
 * Represents a chunk's terrain data.
 */
export interface GeneratedChunkData {
  /** Chunk X coordinate (in chunk space) */
  chunkX: number;
  /** Chunk Z coordinate (in chunk space) */
  chunkZ: number;
  /** Blocks in this chunk */
  blocks: GeneratedBlock[];
}

/**
 * Converts a block type enum value to its string representation.
 * @param blockType - The block type enum value.
 * @returns The string identifier for the block type.
 */
function blockTypeToString(blockType: BlockType): string {
  switch (blockType) {
    case BlockType.GRASS:
      return 'grass';
    case BlockType.DIRT:
      return 'dirt';
    case BlockType.STONE:
      return 'stone';
    case BlockType.WOOD:
      return 'wood';
    case BlockType.LEAVES:
      return 'leaves';
    case BlockType.SAND:
      return 'sand';
    case BlockType.WATER:
      return 'water';
    case BlockType.AIR:
    default:
      return 'air';
  }
}

/**
 * Generates terrain blocks for a chunk using the provided seed.
 * Deterministic: same seed and chunk coordinates always produce the same terrain.
 *
 * @param chunkX - Chunk X coordinate.
 * @param chunkZ - Chunk Z coordinate.
 * @param seed - World seed for deterministic generation.
 * @returns GeneratedChunkData containing all blocks for the chunk.
 */
export function generateChunkTerrain(
  chunkX: number,
  chunkZ: number,
  seed: number,
): GeneratedChunkData {
  const blocks: GeneratedBlock[] = [];
  const noise = createTerrainNoise(seed);

  // Calculate world-space origin of the chunk
  const worldOriginX = chunkX * CHUNK_SIZE;
  const worldOriginZ = chunkZ * CHUNK_SIZE;

  // Generate terrain for each X,Z position in the chunk
  for (let localX = 0; localX < CHUNK_SIZE; localX++) {
    for (let localZ = 0; localZ < CHUNK_SIZE; localZ++) {
      const worldX = worldOriginX + localX;
      const worldZ = worldOriginZ + localZ;

      // Get terrain height from noise (normalized 0-1)
      const heightNoise = noise.heightAt(worldX * 0.02, worldZ * 0.02);

      // Scale to reasonable terrain height (5 to WORLD_HEIGHT - 5)
      const terrainHeight = Math.floor(5 + heightNoise * (WORLD_HEIGHT - 10));

      // Generate blocks from bedrock (y=0) to terrain height
      for (let y = 0; y <= terrainHeight; y++) {
        let blockType: BlockType;

        if (y === 0) {
          // Bedrock layer (use stone as there's no bedrock type)
          blockType = BlockType.STONE;
        } else if (y === terrainHeight) {
          // Surface layer - grass or sand based on height
          blockType = terrainHeight < 8 ? BlockType.SAND : BlockType.GRASS;
        } else if (y >= terrainHeight - 3) {
          // Sub-surface layers
          blockType = terrainHeight < 8 ? BlockType.SAND : BlockType.DIRT;
        } else {
          // Deep underground - stone
          blockType = BlockType.STONE;
        }

        blocks.push({
          x: worldX,
          y,
          z: worldZ,
          type: blockTypeToString(blockType),
        });
      }
    }
  }

  return { chunkX, chunkZ, blocks };
}
