/**
 * @fileoverview Simplex noise wrapper for procedural terrain generation.
 * Provides deterministic noise functions seeded for reproducible world generation.
 */

import { createNoise2D, createNoise3D } from 'simplex-noise';

/**
 * A seeded pseudo-random number generator function.
 * Returns values in the range [0, 1).
 */
type SeededRandomFn = () => number;

/**
 * Terrain noise interface providing height and density sampling.
 */
interface TerrainNoise {
  /**
   * Samples 2D noise for terrain height at the given coordinates.
   * @param x - The x coordinate in world space.
   * @param z - The z coordinate in world space.
   * @returns A normalized height value in the range [0, 1].
   */
  heightAt: (x: number, z: number) => number;

  /**
   * Samples 3D noise for terrain density at the given coordinates.
   * Used for cave generation and overhangs.
   * @param x - The x coordinate in world space.
   * @param y - The y (vertical) coordinate in world space.
   * @param z - The z coordinate in world space.
   * @returns A normalized density value in the range [0, 1].
   */
  densityAt: (x: number, y: number, z: number) => number;
}

/**
 * Creates a seeded pseudo-random number generator.
 * The same seed will always produce the same sequence of numbers.
 *
 * Uses a simple Linear Congruential Generator (LCG) algorithm for deterministic
 * random number generation suitable for procedural terrain.
 *
 * @param seed - The seed value for the PRNG. Must be a finite number.
 * @returns A function that returns pseudo-random numbers in [0, 1).
 *
 * @example
 * ```typescript
 * const random1 = seededRandom(12345);
 * const random2 = seededRandom(12345);
 *
 * console.log(random1()); // 0.123...
 * console.log(random2()); // 0.123... (same sequence)
 * ```
 */
export function seededRandom(seed: number): SeededRandomFn {
  // Normalize seed to a positive integer
  let state = Math.abs(Math.floor(seed)) || 1;

  return function (): number {
    // LCG parameters (from Numerical Recipes)
    // Using multiplication and bitwise operations for integer math
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296; // Divide by 2^32 to get [0, 1)
  };
}

/**
 * Creates a terrain noise generator with deterministic output based on seed.
 *
 * The returned object provides methods for sampling 2D and 3D Simplex noise,
 * both normalized to the [0, 1] range for ease of use in terrain generation.
 *
 * Use `heightAt` for generating base terrain heightmaps.
 * Use `densityAt` for 3D features like caves, overhangs, and ore deposits.
 *
 * @param seed - The seed value for deterministic noise generation.
 * @returns A TerrainNoise object with heightAt and densityAt methods.
 *
 * @example
 * ```typescript
 * const noise = createTerrainNoise(42);
 *
 * // Get terrain height at position
 * const height = noise.heightAt(100, 200);
 * console.log(height); // Value between 0 and 1
 *
 * // Check density for cave generation
 * const density = noise.densityAt(100, 50, 200);
 * if (density < 0.4) {
 *   // This is air (cave)
 * }
 * ```
 */
export function createTerrainNoise(seed: number): TerrainNoise {
  const random = seededRandom(seed);
  const noise2D = createNoise2D(random);
  const noise3D = createNoise3D(random);

  /**
   * Normalizes a noise value from [-1, 1] to [0, 1].
   * @param value - The noise value in range [-1, 1].
   * @returns The normalized value in range [0, 1].
   */
  const normalize = (value: number): number => {
    return (value + 1) * 0.5;
  };

  return {
    heightAt: (x: number, z: number): number => {
      return normalize(noise2D(x, z));
    },

    densityAt: (x: number, y: number, z: number): number => {
      return normalize(noise3D(x, y, z));
    },
  };
}
