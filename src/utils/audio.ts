/**
 * @fileoverview Audio utility placeholder for sound effects.
 *
 * This module provides a hook point for future audio implementation.
 * Currently logs sound events in development mode and is silent in production.
 * The structure allows adding real audio files later without changing callers.
 *
 * Future implementation may include:
 * - Web Audio API for spatial sound
 * - Audio sprite sheets for efficient loading
 * - Volume and category controls
 */

/**
 * Valid sound effect names that can be played in the game.
 *
 * - 'break': Sound when a block is destroyed
 * - 'place': Sound when a block is placed
 * - 'walk': Footstep sound during player movement
 * - 'jump': Sound when the player jumps
 */
export type SoundName = 'break' | 'place' | 'walk' | 'jump';

/**
 * Plays a sound effect by name.
 *
 * This is a placeholder implementation that logs to console in development mode
 * and does nothing in production. The function signature is stable and will not
 * change when real audio is implemented, allowing callers to be written now
 * without modification later.
 *
 * @param name - The name of the sound effect to play. Must be one of the
 *               valid SoundName values.
 *
 * @example
 * ```typescript
 * // When a block is destroyed
 * playSound('break');
 *
 * // When a block is placed
 * playSound('place');
 *
 * // During player movement (throttled)
 * playSound('walk');
 *
 * // When player jumps
 * playSound('jump');
 * ```
 */
export function playSound(name: SoundName): void {
  // Only log in development mode - silent in production
  if (import.meta.env.DEV) {
    console.log(`[Audio] ${name}`);
  }
}
