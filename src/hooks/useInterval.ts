import { useEffect, useRef } from 'react';

/**
 * Hook for setting up an interval that executes a callback at a fixed delay.
 *
 * This hook handles the common pitfalls of using `setInterval` in React:
 * - Avoids stale closures by storing the callback in a ref
 * - Only restarts the interval when `delay` changes, not when `callback` changes
 * - Properly cleans up the interval on unmount or when `delay` changes
 * - Works correctly with React strict mode (handles double-mounting)
 *
 * When `delay` is `null`, the interval is paused and no timer is scheduled.
 * This is useful for conditionally enabling/disiding timed behavior without
 * unmounting the component.
 *
 * @param callback - Function to execute on each interval tick. The callback
 *                   is stored in a ref, so changes to it won't restart the interval.
 * @param delay - Delay in milliseconds between each callback execution.
 *                Pass `null` to pause the interval (no timer runs).
 *
 * @example
 * ```tsx
 * // Basic game loop running at 60fps
 * function GameLoop() {
 *   useInterval(() => {
 *     updateGameLogic();
 *   }, 1000 / 60);
 *
 *   return <div>Game running...</div>;
 * }
 * ```
 *
 * @example
 * ```tsx
 * // Conditional interval (paused when game is paused)
 * function PlayerMovement() {
 *   const { isPaused } = useGameStore();
 *
 *   useInterval(() => {
 *     processMovement();
 *   }, isPaused ? null : 16); // ~60fps when not paused
 *
 *   return null;
 * }
 * ```
 *
 * @example
 * ```tsx
 * // Animation frame counter
 * function AnimatedSprite() {
 *   const [frame, setFrame] = useState(0);
 *
 *   useInterval(() => {
 *     setFrame((f) => (f + 1) % 8); // 8-frame animation
 *   }, 100); // 10fps animation
 *
 *   return <Sprite frame={frame} />;
 * }
 * ```
 *
 * @example
 * ```tsx
 * // Day/night cycle timer
 * function DayNightCycle() {
 *   const { gameTime, incrementGameTime } = useGameStore();
 *
 *   useInterval(() => {
 *     incrementGameTime();
 *   }, 1000); // 1 second = 1 game minute
 *
 *   return <Sky time={gameTime} />;
 * }
 * ```
 */
export function useInterval(callback: () => void, delay: number | null): void {
  // Store the callback in a ref to avoid restarting the interval
  // when the callback changes. This allows the callback to access
  // fresh values from closures without re-scheduling the interval.
  const savedCallback = useRef<() => void>(callback);

  // Update the ref whenever the callback changes so the interval
  // always calls the latest version.
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  // Set up the interval. Only re-run this effect when delay changes.
  useEffect(() => {
    // If delay is null, don't schedule an interval (paused state).
    if (delay === null) {
      return;
    }

    // Create the interval that calls the saved callback.
    const id = setInterval(() => {
      savedCallback.current();
    }, delay);

    // Cleanup function clears the interval on unmount or before
    // the next effect run (when delay changes).
    return () => {
      clearInterval(id);
    };
  }, [delay]);
}
