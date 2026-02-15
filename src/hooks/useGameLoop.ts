import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { useGameTime } from './useGameTime';

/**
 * Return type for the useGameLoop hook.
 */
export interface GameLoopResult {
  /** Time elapsed since the last frame in seconds */
  deltaTime: number;
  /** Whether the game is currently paused */
  isPaused: boolean;
}

/**
 * Hook that runs the main game update loop every R3F frame.
 *
 * This hook integrates with React Three Fiber's render loop to provide
 * frame-based updates to game systems. It uses useFrame's callback with
 * delta time to ensure consistent timing regardless of frame rate.
 *
 * The game loop pattern centralizes all per-frame logic:
 * - Updates game time (day/night cycle)
 * - Provides delta time for physics and animations
 * - Coordinates with other systems through returned values
 *
 * Delta time is provided in seconds (matching R3F's convention) for use
 * by physics calculations, movement interpolation, and other time-based
 * systems. The game time store receives time in milliseconds for the
 * day/night cycle calculations.
 *
 * @returns Object containing deltaTime (in seconds) and isPaused state
 *
 * @example
 * ```tsx
 * function App() {
 *   const { deltaTime, isPaused } = useGameLoop();
 *
 *   // deltaTime can be used for physics, animations, etc.
 *   // isPaused can control UI overlays or other systems
 *
 *   return (
 *     <Canvas>
 *       {/* Scene components *\/}
 *     </Canvas>
 *   );
 * }
 * ```
 */
export function useGameLoop(): GameLoopResult {
  const { updateTime } = useGameTime();
  const deltaTimeRef = useRef<number>(0);
  const isPausedRef = useRef<boolean>(false);

  useFrame((_, delta: number) => {
    // Store delta time for return value
    deltaTimeRef.current = delta;

    // Skip updates if paused
    if (isPausedRef.current) {
      return;
    }

    // Update game time (convert seconds to milliseconds)
    const deltaMs = delta * 1000;
    updateTime(deltaMs);
  });

  return {
    deltaTime: deltaTimeRef.current,
    isPaused: isPausedRef.current,
  };
}
