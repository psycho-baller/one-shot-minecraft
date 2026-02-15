/**
 * World boundary utilities for validating and clamping positions.
 * Used to prevent players and operations from accessing areas outside generated terrain.
 *
 * The world bounds are calculated based on render distance:
 * - Horizontal (X, Z): Extends RENDER_DISTANCE * CHUNK_SIZE blocks from origin in each direction
 * - Vertical (Y): Extends from 0 to WORLD_HEIGHT
 *
 * @module worldBounds
 */

import { CHUNK_SIZE, RENDER_DISTANCE, WORLD_HEIGHT } from './constants';

/**
 * The minimum X coordinate within valid world bounds.
 * Calculated as negative of the render distance multiplied by chunk size.
 */
const MIN_X: number = -RENDER_DISTANCE * CHUNK_SIZE;

/**
 * The maximum X coordinate within valid world bounds.
 * Calculated as render distance multiplied by chunk size.
 */
const MAX_X: number = RENDER_DISTANCE * CHUNK_SIZE;

/**
 * The minimum Y coordinate within valid world bounds.
 * Ground level, below which no blocks exist.
 */
const MIN_Y: number = 0;

/**
 * The maximum Y coordinate within valid world bounds.
 * Represents the build height limit.
 */
const MAX_Y: number = WORLD_HEIGHT;

/**
 * The minimum Z coordinate within valid world bounds.
 * Calculated as negative of the render distance multiplied by chunk size.
 */
const MIN_Z: number = -RENDER_DISTANCE * CHUNK_SIZE;

/**
 * The maximum Z coordinate within valid world bounds.
 * Calculated as render distance multiplied by chunk size.
 */
const MAX_Z: number = RENDER_DISTANCE * CHUNK_SIZE;

/**
 * Checks if a position is within the valid world bounds.
 *
 * The world bounds define the playable area where terrain is generated and
 * rendered. Positions outside these bounds are not rendered and should be
 * considered invalid for gameplay purposes.
 *
 * @param x - The X coordinate to check.
 * @param y - The Y coordinate to check.
 * @param z - The Z coordinate to check.
 * @returns True if the position is within world bounds, false otherwise.
 *
 * @example
 * ```typescript
 * if (isInWorldBounds(playerX, playerY, playerZ)) {
 *   // Safe to move or place blocks
 * } else {
 *   // Prevent action - outside generated terrain
 * }
 * ```
 */
export function isInWorldBounds(x: number, y: number, z: number): boolean {
  return x >= MIN_X && x <= MAX_X && y >= MIN_Y && y <= MAX_Y && z >= MIN_Z && z <= MAX_Z;
}

/**
 * Clamps a position to the valid world bounds.
 *
 * If any coordinate is outside the world bounds, it will be adjusted to the
 * nearest valid value. This is useful for ensuring player movement or block
 * placement stays within the generated terrain area.
 *
 * @param x - The X coordinate to clamp.
 * @param y - The Y coordinate to clamp.
 * @param z - The Z coordinate to clamp.
 * @returns A tuple [clampedX, clampedY, clampedZ] with coordinates clamped to valid world bounds.
 *
 * @example
 * ```typescript
 * // Clamp player position after movement
 * const [validX, validY, validZ] = clampToWorldBounds(newX, newY, newZ);
 * setPosition([validX, validY, validZ]);
 * ```
 */
export function clampToWorldBounds(x: number, y: number, z: number): [number, number, number] {
  const clampedX = Math.max(MIN_X, Math.min(MAX_X, x));
  const clampedY = Math.max(MIN_Y, Math.min(MAX_Y, y));
  const clampedZ = Math.max(MIN_Z, Math.min(MAX_Z, z));
  return [clampedX, clampedY, clampedZ];
}
