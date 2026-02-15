import { Stats } from '@react-three/drei';

/**
 * Performance monitoring component that displays an in-engine FPS counter.
 *
 * Only renders in development mode. Returns null in production builds,
 * ensuring no performance overhead in the shipped application.
 *
 * Uses the Stats component from @react-three/drei, which displays
 * frames per second and frame time in the corner of the viewport.
 *
 * @returns The Stats component in development, or null in production.
 */
export function FPSCounter(): React.ReactElement | null {
  if (import.meta.env.PROD) {
    return null;
  }

  return <Stats />;
}
