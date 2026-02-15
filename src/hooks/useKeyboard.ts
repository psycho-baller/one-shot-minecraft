import { useEffect, useMemo, useState } from 'react';

/**
 * Interface representing the current state of keyboard input.
 */
export interface KeyboardState {
  /**
   * Map of key codes to their pressed state.
   * A key is `true` when currently pressed, and `false` or absent when not pressed.
   *
   * Common key codes used in the game:
   * - Movement: `KeyW`, `KeyA`, `KeyS`, `KeyD`
   * - Jump: `Space`
   * - Sprint/Sneak: `ShiftLeft`, `ShiftRight`
   * - Inventory: `KeyE`
   * - Hotbar slots: `Digit1` through `Digit9`
   * - Menu/Pause: `Escape`
   */
  keys: Record<string, boolean>;
}

/**
 * Hook for tracking keyboard input state in real-time.
 *
 * Sets up `keydown` and `keyup` event listeners on mount and removes them on unmount.
 * Returns a memoized object with a `keys` property that maps key codes to boolean
 * values indicating whether each key is currently pressed.
 *
 * This hook handles React strict mode correctly by properly cleaning up event
 * listeners on unmount, preventing memory leaks from double-mount scenarios.
 *
 * @returns {KeyboardState} Object containing the current keyboard state.
 *
 * @example
 * ```tsx
 * function Player() {
 *   const { keys } = useKeyboard();
 *
 *   // Check movement keys
 *   if (keys.KeyW) moveForward();
 *   if (keys.KeyS) moveBackward();
 *   if (keys.KeyA) moveLeft();
 *   if (keys.KeyD) moveRight();
 *
 *   // Jump when space is pressed
 *   if (keys.Space) jump();
 *
 *   // Sprint when shift is held
 *   const isSprinting = keys.ShiftLeft || keys.ShiftRight;
 * }
 * ```
 *
 * @example
 * ```tsx
 * function GameUI() {
 *   const { keys } = useKeyboard();
 *
 *   // Toggle inventory with E key
 *   useEffect(() => {
 *     if (keys.KeyE) {
 *       toggleInventory();
 *     }
 *   }, [keys.KeyE]);
 * }
 * ```
 */
export function useKeyboard(): KeyboardState {
  const [pressedKeys, setPressedKeys] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    /**
     * Handles keydown events by adding the key code to the pressed set.
     */
    const handleKeyDown = (event: KeyboardEvent): void => {
      setPressedKeys((prev) => {
        // Create new Set to trigger re-render
        const next = new Set(prev);
        next.add(event.code);
        return next;
      });
    };

    /**
     * Handles keyup events by removing the key code from the pressed set.
     */
    const handleKeyUp = (event: KeyboardEvent): void => {
      setPressedKeys((prev) => {
        const next = new Set(prev);
        next.delete(event.code);
        return next;
      });
    };

    /**
     * Handles window blur by clearing all pressed keys.
     * Prevents stuck keys when the user switches tabs or windows.
     */
    const handleBlur = (): void => {
      setPressedKeys(new Set());
    };

    // Add event listeners
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    // Cleanup function removes all listeners on unmount
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  // Memoize the keys object to prevent unnecessary re-renders in consumers
  const keys = useMemo<Record<string, boolean>>(() => {
    const result: Record<string, boolean> = {};
    pressedKeys.forEach((code) => {
      result[code] = true;
    });
    return result;
  }, [pressedKeys]);

  // Memoize the return object
  return useMemo<KeyboardState>(() => ({ keys }), [keys]);
}
