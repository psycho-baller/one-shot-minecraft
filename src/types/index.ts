/**
 * @fileoverview Central type definitions shared across the Minecraft clone.
 *
 * This module exports all shared TypeScript types used by multiple components,
 * stores, and utilities throughout the codebase. Importing from this single
 * location ensures type consistency and prevents duplication.
 *
 * @example
 * ```typescript
 * import { Vector3, BlockPosition, ChunkPosition, RaycastResult } from '../types';
 * ```
 */

import { BlockType } from '../utils/constants';

/**
 * A 3-element tuple representing a position or direction in 3D space.
 *
 * This tuple format is compatible with Three.js and React Three Fiber,
 * which commonly use [x, y, z] arrays for vectors.
 *
 * @remarks
 * Prefer `Vector3` for positions/directions when interfacing with Three.js APIs.
 * Use `BlockPosition` when you need named x, y, z properties for clarity.
 *
 * @example
 * ```typescript
 * const position: Vector3 = [8, 20, 8];
 * const velocity: Vector3 = [0, -9.8, 0];
 *
 * // Use with Three.js
 * camera.position.set(...position);
 * ```
 */
export type Vector3 = [number, number, number];

/**
 * Represents a block's position in world coordinates using named properties.
 *
 * Unlike `Vector3` tuple, this interface provides named x, y, z properties
 * for improved code readability when working with block positions.
 *
 * @remarks
 * Y-coordinate 0 is the bottom of the world. Positive Y is upward.
 * Block positions are typically integers, but this type allows floats
 * for intermediate calculations (e.g., raycast results).
 *
 * @example
 * ```typescript
 * const blockPos: BlockPosition = { x: 10, y: 64, z: -5 };
 *
 * // Convert to Vector3 tuple
 * const tuple: Vector3 = [blockPos.x, blockPos.y, blockPos.z];
 * ```
 */
export interface BlockPosition {
  /** Block position on the X axis (west-east). */
  x: number;
  /** Block position on the Y axis (vertical, 0 = bottom). */
  y: number;
  /** Block position on the Z axis (north-south). */
  z: number;
}

/**
 * Identifies a chunk in the world grid using chunk coordinates.
 *
 * Chunks are fixed-size sections of the world (default 16x16 blocks horizontally).
 * Chunk coordinates are distinct from block coordinates - one chunk contains
 * CHUNK_SIZE x CHUNK_SIZE blocks in the horizontal plane.
 *
 * @remarks
 * World coordinates can be converted to chunk coordinates:
 * - chunkX = Math.floor(worldX / CHUNK_SIZE)
 * - chunkZ = Math.floor(worldZ / CHUNK_SIZE)
 *
 * @example
 * ```typescript
 * const chunk: ChunkPosition = { chunkX: 2, chunkZ: -1 };
 *
 * // This chunk contains blocks from world X: 32-47, Z: -16 to -1
 * ```
 */
export interface ChunkPosition {
  /** Chunk coordinate on the X axis in the world grid. */
  chunkX: number;
  /** Chunk coordinate on the Z axis in the world grid. */
  chunkZ: number;
}

/**
 * Result of a raycast operation for block interaction.
 *
 * Contains information about where a ray (typically from the player's view
 * direction) intersects with a block in the world. Used for block breaking
 * and placing mechanics.
 *
 * @remarks
 * - `position` is the intersection point in world coordinates.
 * - `normal` indicates which face of the block was hit (used for placing).
 * - `distance` is the distance from the ray origin to the intersection.
 * - `block` is null if the ray hit nothing or hit a non-block object.
 *
 * @example
 * ```typescript
 * const result: RaycastResult = performRaycast(playerPosition, viewDirection);
 *
 * if (result.block !== null) {
 *   // Hit a block - can break it
 *   removeBlock(result.position);
 *
 *   // Place new block adjacent to the hit face
 *   const placePos = addVectors(result.position, result.normal);
 *   placeBlock(placePos, BlockType.STONE);
 * }
 * ```
 */
export interface RaycastResult {
  /** World position of the ray-block intersection point. */
  position: Vector3;
  /** Normal vector of the hit block face, pointing outward. */
  normal: Vector3;
  /** Distance from ray origin to intersection point. */
  distance: number;
  /** The block type that was hit, or null if no block was hit. */
  block: BlockType | null;
}

/**
 * Represents the state of a player's physics body.
 *
 * Used for tracking player movement and physics simulation.
 */
export interface PlayerState {
  /** Current position in world coordinates. */
  position: Vector3;
  /** Current velocity in units per second. */
  velocity: Vector3;
  /** Whether the player is standing on solid ground. */
  isGrounded: boolean;
}

/**
 * Configuration for a single hotbar slot.
 *
 * The hotbar is the 9-slot quick-access inventory bar at the bottom of the screen.
 */
export interface HotbarSlot {
  /** Block type identifier for this slot. */
  blockType: BlockType;
  /** Number of items in this slot. */
  count: number;
}

/**
 * Represents a single face of a block for rendering and collision.
 *
 * Each block has 6 faces, but only exposed faces (adjacent to air or transparent blocks)
 * need to be rendered.
 */
export interface BlockFace {
  /** Position of the block this face belongs to. */
  blockPosition: BlockPosition;
  /** The direction this face is facing. */
  direction: BlockFaceDirection;
  /** Whether this face should be rendered (exposed to air). */
  isVisible: boolean;
}

/**
 * Cardinal directions for block faces.
 *
 * Used to identify which face of a block is being interacted with
 * or which direction a block face is pointing.
 */
export enum BlockFaceDirection {
  /** Top face (positive Y). */
  TOP = 'top',
  /** Bottom face (negative Y). */
  BOTTOM = 'bottom',
  /** North face (negative Z). */
  NORTH = 'north',
  /** South face (positive Z). */
  SOUTH = 'south',
  /** East face (positive X). */
  EAST = 'east',
  /** West face (negative X). */
  WEST = 'west',
}

/**
 * Normal vectors for each block face direction.
 *
 * Maps BlockFaceDirection to unit vectors pointing in that direction.
 */
export const BLOCK_FACE_NORMALS: Record<BlockFaceDirection, Vector3> = {
  [BlockFaceDirection.TOP]: [0, 1, 0],
  [BlockFaceDirection.BOTTOM]: [0, -1, 0],
  [BlockFaceDirection.NORTH]: [0, 0, -1],
  [BlockFaceDirection.SOUTH]: [0, 0, 1],
  [BlockFaceDirection.EAST]: [1, 0, 0],
  [BlockFaceDirection.WEST]: [-1, 0, 0],
};

/**
 * Texture coordinates for block face UV mapping.
 *
 * Defines the UV coordinates for the four corners of a block face texture.
 */
export interface BlockTextureCoords {
  /** UV coordinate for top-left corner. */
  topLeft: [number, number];
  /** UV coordinate for top-right corner. */
  topRight: [number, number];
  /** UV coordinate for bottom-left corner. */
  bottomLeft: [number, number];
  /** UV coordinate for bottom-right corner. */
  bottomRight: [number, number];
}

/**
 * World coordinate bounds for a chunk.
 *
 * Defines the minimum and maximum world coordinates that a chunk occupies.
 */
export interface ChunkBounds {
  /** Minimum X world coordinate in this chunk. */
  minX: number;
  /** Maximum X world coordinate in this chunk (exclusive). */
  maxX: number;
  /** Minimum Z world coordinate in this chunk. */
  minZ: number;
  /** Maximum Z world coordinate in this chunk (exclusive). */
  maxZ: number;
}

/**
 * Utility function type for converting world coordinates to chunk coordinates.
 */
export type WorldToChunkFn = (worldX: number, worldZ: number) => ChunkPosition;

/**
 * Utility function type for converting chunk coordinates to world coordinates.
 */
export type ChunkToWorldFn = (chunkPos: ChunkPosition) => ChunkBounds;
