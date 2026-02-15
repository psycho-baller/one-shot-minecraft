/**
 * Matrix transformation utilities for instanced mesh rendering.
 *
 * Provides functions for creating and updating transformation matrices
 * used in efficient block rendering via THREE.InstancedMesh.
 */

import * as THREE from 'three';

/**
 * Creates a translation matrix for a block at the given position.
 *
 * Generates a 4x4 transformation matrix that translates a unit cube
 * to the specified world coordinates. Used for positioning instances
 * in an instanced mesh for efficient block rendering.
 *
 * @param x - The x-coordinate of the block position.
 * @param y - The y-coordinate of the block position.
 * @param z - The z-coordinate of the block position.
 * @returns A THREE.Matrix4 representing the translation transform.
 *
 * @example
 * ```tsx
 * const matrix = createBlockMatrix(10, 5, 3);
 * // Creates a matrix that positions a block at (10, 5, 3)
 * ```
 */
export function createBlockMatrix(
  x: number,
  y: number,
  z: number
): THREE.Matrix4 {
  const matrix = new THREE.Matrix4();
  matrix.setPosition(x, y, z);
  return matrix;
}

/**
 * Updates a single instance's transform matrix in an instanced mesh.
 *
 * Applies the provided transformation matrix to the instance at the
 * specified index and marks the instanced mesh for GPU update. This is
 * more efficient than updating all instances when only one changes.
 *
 * @param mesh - The THREE.InstancedMesh to update.
 * @param index - The index of the instance to update (0-based).
 * @param matrix - The new transformation matrix for the instance.
 *
 * @example
 * ```tsx
 * const mesh = new THREE.InstancedMesh(geometry, material, 1000);
 * const matrix = createBlockMatrix(10, 5, 3);
 * updateInstanceMatrix(mesh, 42, matrix);
 * // Instance 42 now has the new transform and mesh is marked for update
 * ```
 */
export function updateInstanceMatrix(
  mesh: THREE.InstancedMesh,
  index: number,
  matrix: THREE.Matrix4
): void {
  mesh.setMatrixAt(index, matrix);
  mesh.instanceMatrix.needsUpdate = true;
}
