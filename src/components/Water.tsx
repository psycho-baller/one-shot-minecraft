import { usePlane } from '@react-three/cannon';
import { CHUNK_SIZE, RENDER_DISTANCE, BlockType } from '../utils/constants';

/**
 * Water level in world Y coordinates.
 * Defines the height at which water appears in the world.
 */
const WATER_LEVEL: number = 8;

/**
 * Semi-transparent water plane component for visual water rendering.
 *
 * This component creates a horizontal plane at water level (y=8) with a semi-transparent
 * blue material. The water plane spans across the render distance to cover the visible
 * world area. Unlike solid blocks, water allows players to move through it, enabling
 * swimming behavior.
 *
 * The physics body is configured as a non-solid trigger body, meaning the player can
 * freely pass through the water volume. The visual representation uses a transparent
 * material with 0.6 alpha to allow visibility of underwater terrain.
 *
 * The water color (#1E90FF - Dodger Blue) corresponds to the {@link BlockType.WATER}
 * definition for visual consistency across the game.
 *
 * @remarks
 * The plane uses 'Static' physics type as water doesn't move or respond to forces.
 * The isTrigger setting ensures water doesn't physically block entities while still
 * allowing for future collision detection for swimming mechanics.
 * Future swimming mechanics can utilize the physics body for buoyancy simulation.
 *
 * @example
 * ```tsx
 * // In your scene:
 * <Physics gravity={[0, -30, 0]}>
 *   <Player />
 *   <Ground />
 *   <Water />
 * </Physics>
 * ```
 */
export function Water(): JSX.Element {
  // Create physics plane for water - non-solid trigger for swimming
  // BlockType.WATER (value: 7) represents water blocks in the world
  usePlane(() => ({
    rotation: [-Math.PI / 2, 0, 0],
    position: [0, WATER_LEVEL, 0],
    type: 'Static',
    args: [CHUNK_SIZE * RENDER_DISTANCE * 2, CHUNK_SIZE * RENDER_DISTANCE * 2],
    // Make non-solid so player can swim through (trigger body)
    isTrigger: true,
  }));

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, WATER_LEVEL, 0]}
      receiveShadow
    >
      <planeGeometry
        args={[CHUNK_SIZE * RENDER_DISTANCE * 2, CHUNK_SIZE * RENDER_DISTANCE * 2]}
      />
      <meshStandardMaterial
        color="#1E90FF"
        transparent
        opacity={0.6}
        side={2} // DoubleSide to see from above and below
      />
    </mesh>
  );
}
