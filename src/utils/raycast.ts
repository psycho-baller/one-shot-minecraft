/**
 * @fileoverview Centralized raycasting utilities for block interaction and preview.
 * Provides functions for casting rays from the camera and intersecting with blocks.
 */

import * as THREE from 'three';

/**
 * Represents a block in the world for raycasting purposes.
 */
export interface RaycastBlock {
  /** Block position as [x, y, z] tuple. */
  position: [number, number, number];
  /** Block type identifier. */
  type: number;
}

/**
 * Result of a ray intersection with a block.
 */
export interface BlockIntersection {
  /** The world-space point where the ray hit the block. */
  point: THREE.Vector3;
  /** The surface normal at the hit point (points outward from the block face). */
  normal: THREE.Vector3;
  /** The block that was hit. */
  block: RaycastBlock;
  /** Distance from the ray origin to the hit point. */
  distance: number;
}

/**
 * Extracts a ray from the camera's current view.
 *
 * The ray originates from the camera's position and extends in the direction
 * the camera is looking (center of the viewport).
 *
 * @param camera - The THREE.Camera to extract the ray from.
 * @param maxDistance - Maximum distance the ray should extend (unused for calculation,
 *                      but useful for context and downstream limit enforcement).
 * @returns An object containing the ray origin (camera position) and direction
 *          (forward direction from camera).
 *
 * @example
 * ```typescript
 * const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
 * camera.position.set(0, 10, 0);
 * camera.lookAt(10, 10, 10);
 *
 * const { origin, direction } = raycastFromCamera(camera, 10);
 * // origin is (0, 10, 0)
 * // direction is normalized forward vector
 * ```
 */
export function raycastFromCamera(
  camera: THREE.Camera,
  _maxDistance: number
): { origin: THREE.Vector3; direction: THREE.Vector3 } {
  const origin = new THREE.Vector3();
  const direction = new THREE.Vector3();

  // Get world position of the camera
  camera.getWorldPosition(origin);

  // Get the forward direction from the camera
  // For both PerspectiveCamera and OrthographicCamera, we use getWorldDirection
  camera.getWorldDirection(direction);

  // Direction is already normalized by getWorldDirection
  return { origin, direction };
}

/**
 * Finds the first block hit by a ray.
 *
 * Performs ray-AABB (Axis-Aligned Bounding Box) intersection tests against
 * all provided blocks and returns the closest intersection. Blocks are assumed
 * to be unit cubes (1x1x1) centered at their position coordinates.
 *
 * @param origin - The starting point of the ray in world space.
 * @param direction - The normalized direction of the ray.
 * @param blocks - Map of block keys to block data (position and type).
 * @param maxDistance - Maximum distance to check for intersections. Defaults to Infinity.
 * @returns The closest block intersection, or null if no block is hit within range.
 *
 * @remarks
 * The normal vector indicates which face of the block was hit:
 * - (1, 0, 0): +X face (right)
 * - (-1, 0, 0): -X face (left)
 * - (0, 1, 0): +Y face (top)
 * - (0, -1, 0): -Y face (bottom)
 * - (0, 0, 1): +Z face (front)
 * - (0, 0, -1): -Z face (back)
 *
 * This normal direction is crucial for block placement - placing a block adjacent
 * to the hit face requires offsetting by the normal.
 *
 * @example
 * ```typescript
 * const blocks = new Map([
 *   ['0,0,0', { position: [0, 0, 0], type: 1 }],
 *   ['1,0,0', { position: [1, 0, 0], type: 2 }],
 * ]);
 *
 * const origin = new THREE.Vector3(-5, 0, 0);
 * const direction = new THREE.Vector3(1, 0, 0);
 *
 * const hit = intersectBlocks(origin, direction, blocks, 10);
 * // hit.block.position === [0, 0, 0]
 * // hit.normal === (-1, 0, 0) - hit the left face
 * ```
 */
export function intersectBlocks(
  origin: THREE.Vector3,
  direction: THREE.Vector3,
  blocks: Map<string, RaycastBlock>,
  maxDistance: number = Infinity
): BlockIntersection | null {
  let closestHit: BlockIntersection | null = null;

  // Iterate through all blocks and find the closest intersection
  for (const block of blocks.values()) {
    const intersection = intersectBlockAABB(origin, direction, block, maxDistance);

    if (intersection !== null) {
      if (closestHit === null || intersection.distance < closestHit.distance) {
        closestHit = intersection;
      }
    }
  }

  return closestHit;
}

/**
 * Performs ray-AABB intersection test against a single block.
 *
 * Uses the slab method for efficient ray-box intersection. The block is
 * treated as a unit cube centered at the block position (the position
 * represents the minimum corner of the cube).
 *
 * @param origin - Ray origin in world space.
 * @param direction - Ray direction (must be normalized).
 * @param block - The block to test against.
 * @param maxDistance - Maximum intersection distance.
 * @returns Intersection result or null if no hit.
 */
function intersectBlockAABB(
  origin: THREE.Vector3,
  direction: THREE.Vector3,
  block: RaycastBlock,
  maxDistance: number
): BlockIntersection | null {
  const [bx, by, bz] = block.position;

  // Block AABB bounds (unit cube from position to position + 1)
  const minX = bx;
  const maxX = bx + 1;
  const minY = by;
  const maxY = by + 1;
  const minZ = bz;
  const maxZ = bz + 1;

  // Slab method for ray-AABB intersection
  let tMin = 0;
  let tMax = maxDistance;

  // Track which axis we enter from
  let entryAxis: 'x' | 'y' | 'z' = 'x';
  let entrySign: number = -1;

  // Check X slab
  const invDirX = direction.x !== 0 ? 1 / direction.x : Infinity;
  let t1X = (minX - origin.x) * invDirX;
  let t2X = (maxX - origin.x) * invDirX;

  if (t1X > t2X) {
    const temp = t1X;
    t1X = t2X;
    t2X = temp;
  }

  if (t1X > tMin) {
    tMin = t1X;
    entryAxis = 'x';
    entrySign = direction.x < 0 ? 1 : -1;
  }
  tMax = Math.min(tMax, t2X);

  if (tMin > tMax || tMax < 0) {
    return null;
  }

  // Check Y slab
  const invDirY = direction.y !== 0 ? 1 / direction.y : Infinity;
  let t1Y = (minY - origin.y) * invDirY;
  let t2Y = (maxY - origin.y) * invDirY;

  if (t1Y > t2Y) {
    const temp = t1Y;
    t1Y = t2Y;
    t2Y = temp;
  }

  if (t1Y > tMin) {
    tMin = t1Y;
    entryAxis = 'y';
    entrySign = direction.y < 0 ? 1 : -1;
  }
  tMax = Math.min(tMax, t2Y);

  if (tMin > tMax || tMax < 0) {
    return null;
  }

  // Check Z slab
  const invDirZ = direction.z !== 0 ? 1 / direction.z : Infinity;
  let t1Z = (minZ - origin.z) * invDirZ;
  let t2Z = (maxZ - origin.z) * invDirZ;

  if (t1Z > t2Z) {
    const temp = t1Z;
    t1Z = t2Z;
    t2Z = temp;
  }

  if (t1Z > tMin) {
    tMin = t1Z;
    entryAxis = 'z';
    entrySign = direction.z < 0 ? 1 : -1;
  }
  tMax = Math.min(tMax, t2Z);

  if (tMin > tMax || tMax < 0) {
    return null;
  }

  // If tMin is negative, we're inside the box - use exit point
  const t = tMin >= 0 ? tMin : tMax;

  if (t > maxDistance) {
    return null;
  }

  // Calculate hit point
  const point = new THREE.Vector3(
    origin.x + direction.x * t,
    origin.y + direction.y * t,
    origin.z + direction.z * t
  );

  // Calculate normal based on entry axis
  const normal = new THREE.Vector3();
  if (entryAxis === 'x') {
    normal.set(entrySign, 0, 0);
  } else if (entryAxis === 'y') {
    normal.set(0, entrySign, 0);
  } else {
    normal.set(0, 0, entrySign);
  }

  return {
    point,
    normal,
    block,
    distance: t,
  };
}

/**
 * Gets the block position adjacent to a hit face.
 *
 * Given a block intersection, returns the integer position where a new block
 * should be placed to be adjacent to the hit face.
 *
 * @param hit - The block intersection result.
 * @returns The position [x, y, z] where a new block should be placed.
 *
 * @example
 * ```typescript
 * // Hit the +X face of block at (0, 0, 0)
 * const hit = { block: { position: [0, 0, 0], type: 1 }, normal: new THREE.Vector3(1, 0, 0), ... };
 * const placement = getPlacementPosition(hit);
 * // placement === [1, 0, 0]
 * ```
 */
export function getPlacementPosition(hit: BlockIntersection): [number, number, number] {
  const [bx, by, bz] = hit.block.position;
  const nx = Math.round(hit.normal.x);
  const ny = Math.round(hit.normal.y);
  const nz = Math.round(hit.normal.z);

  return [bx + nx, by + ny, bz + nz];
}
