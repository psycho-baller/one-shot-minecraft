/**
 * @fileoverview Block face culling utilities for render optimization.
 *
 * Face culling is a rendering optimization that avoids drawing block faces
 * that are completely hidden by adjacent solid blocks. This significantly
 * reduces geometry count and improves performance, especially in dense
 * voxel worlds where most internal block faces are never visible.
 *
 * For example, a 16x16x16 chunk contains 4096 blocks, each with 6 faces
 * (24,576 potential quads). With face culling, interior faces between
 * adjacent solid blocks are eliminated, often reducing visible faces by
 * 60-80% depending on terrain density.
 */

import { BlockType } from './constants';

/**
 * Represents the six possible faces of a cube block.
 * Face directions follow standard 3D coordinate conventions:
 * - top/bottom: Y-axis (up/down)
 * - north/south: Z-axis (negative/positive Z)
 * - east/west: X-axis (positive/negative X)
 */
export type BlockFace = 'top' | 'bottom' | 'north' | 'south' | 'east' | 'west';

/**
 * Position offsets for each face direction relative to a block.
 * Used to find adjacent block positions for visibility testing.
 */
const FACE_OFFSETS: Record<BlockFace, [number, number, number]> = {
  top: [0, 1, 0],
  bottom: [0, -1, 0],
  north: [0, 0, -1],
  south: [0, 0, 1],
  east: [1, 0, 0],
  west: [-1, 0, 0],
};

/**
 * Set of block types that are transparent and should NOT hide adjacent faces.
 * Transparent blocks allow seeing through them, so faces behind them remain visible.
 * Includes WATER and LEAVES which are semitransparent in the game world.
 */
const TRANSPARENT_BLOCK_TYPES: Set<number> = new Set([
  BlockType.WATER,
  BlockType.LEAVES,
]);

/**
 * Creates a unique string key for a block position.
 * Used for efficient lookups in the adjacentBlocks map.
 *
 * @param x - The X coordinate of the block position.
 * @param y - The Y coordinate of the block position.
 * @param z - The Z coordinate of the block position.
 * @returns A string key in the format "x,y,z".
 */
function createPositionKey(x: number, y: number, z: number): string {
  return `${x},${y},${z}`;
}

/**
 * Determines which faces of a block are visible based on adjacent blocks.
 *
 * Face culling optimization: A face is hidden (culled) when an adjacent
 * solid block covers it. This prevents rendering internal faces between
 * touching blocks that the player can never see.
 *
 * Visibility rules:
 * - AIR blocks (type 0) never hide faces - they represent empty space.
 * - Transparent blocks (WATER, LEAVES) do NOT hide faces - they can be seen through.
 * - Solid blocks (GRASS, DIRT, STONE, WOOD, SAND) DO hide adjacent faces.
 * - Missing adjacent block entries are treated as AIR (face is visible).
 *
 * @param blockPos - The [x, y, z] position of the block to check.
 * @param adjacentBlocks - Map of position keys ("x,y,z") to block type numbers.
 *                         Should contain the types of blocks adjacent to blockPos.
 * @returns Array of visible face names. Empty array if fully surrounded by solid blocks.
 *
 * @example
 * ```typescript
 * // A block with air above and stone below
 * const adjacentBlocks = new Map([
 *   ['0,2,0', BlockType.AIR],      // top
 *   ['0,0,0', BlockType.STONE],    // bottom
 *   ['0,1,-1', BlockType.DIRT],    // north
 *   ['0,1,1', BlockType.DIRT],     // south
 *   ['1,1,0', BlockType.GRASS],    // east
 *   ['-1,1,0', BlockType.GRASS],   // west
 * ]);
 * const faces = getVisibleFaces([0, 1, 0], adjacentBlocks);
 * console.log(faces); // ['top'] - only top face visible, others hidden by solid blocks
 * ```
 *
 * @example
 * ```typescript
 * // Block next to water shows face toward water
 * const adjacentBlocks = new Map([
 *   ['1,0,0', BlockType.WATER],    // east is water (transparent)
 * ]);
 * const faces = getVisibleFaces([0, 0, 0], adjacentBlocks);
 * console.log(faces); // ['top', 'bottom', 'north', 'south', 'east', 'west']
 *                     // 'east' is visible because water is transparent
 * ```
 *
 * @example
 * ```typescript
 * // Fully surrounded block returns empty array
 * const adjacentBlocks = new Map([
 *   ['0,2,0', BlockType.STONE],    // top
 *   ['0,0,0', BlockType.STONE],    // bottom
 *   ['0,1,-1', BlockType.STONE],   // north
 *   ['0,1,1', BlockType.STONE],    // south
 *   ['1,1,0', BlockType.STONE],    // east
 *   ['-1,1,0', BlockType.STONE],   // west
 * ]);
 * const faces = getVisibleFaces([0, 1, 0], adjacentBlocks);
 * console.log(faces); // [] - no faces visible, fully surrounded
 * ```
 */
export function getVisibleFaces(
  blockPos: [number, number, number],
  adjacentBlocks: Map<string, number>
): BlockFace[] {
  const [blockX, blockY, blockZ] = blockPos;
  const visibleFaces: BlockFace[] = [];

  // Check each of the six faces
  for (const face of Object.keys(FACE_OFFSETS) as BlockFace[]) {
    const [offsetX, offsetY, offsetZ] = FACE_OFFSETS[face];

    // Calculate adjacent block position
    const adjacentX = blockX + offsetX;
    const adjacentY = blockY + offsetY;
    const adjacentZ = blockZ + offsetZ;

    // Look up the adjacent block type
    const positionKey = createPositionKey(adjacentX, adjacentY, adjacentZ);
    const adjacentBlockType = adjacentBlocks.get(positionKey);

    // If no adjacent block entry exists, treat as AIR (face is visible)
    if (adjacentBlockType === undefined) {
      visibleFaces.push(face);
      continue;
    }

    // AIR blocks never hide faces
    if (adjacentBlockType === BlockType.AIR) {
      visibleFaces.push(face);
      continue;
    }

    // Transparent blocks don't hide faces (can see through them)
    if (TRANSPARENT_BLOCK_TYPES.has(adjacentBlockType)) {
      visibleFaces.push(face);
      continue;
    }

    // Solid block hides this face - don't add to visible faces
  }

  return visibleFaces;
}

/**
 * Checks if a block type is transparent (allows seeing through it).
 * Transparent blocks include WATER and LEAVES.
 *
 * @param blockType - The block type number to check.
 * @returns True if the block type is transparent, false otherwise.
 *
 * @example
 * ```typescript
 * isTransparentBlock(BlockType.WATER);  // true
 * isTransparentBlock(BlockType.LEAVES); // true
 * isTransparentBlock(BlockType.STONE);  // false
 * isTransparentBlock(BlockType.AIR);    // false (AIR is empty, not transparent)
 * ```
 */
export function isTransparentBlock(blockType: number): boolean {
  return TRANSPARENT_BLOCK_TYPES.has(blockType);
}

/**
 * Checks if a block type is solid (blocks visibility and hides adjacent faces).
 * Solid blocks are non-AIR and non-transparent.
 *
 * @param blockType - The block type number to check.
 * @returns True if the block type is solid, false otherwise.
 *
 * @example
 * ```typescript
 * isSolidBlock(BlockType.STONE);  // true
 * isSolidBlock(BlockType.GRASS);  // true
 * isSolidBlock(BlockType.WATER);  // false
 * isSolidBlock(BlockType.AIR);    // false
 * ```
 */
export function isSolidBlock(blockType: number): boolean {
  return blockType !== BlockType.AIR && !TRANSPARENT_BLOCK_TYPES.has(blockType);
}
