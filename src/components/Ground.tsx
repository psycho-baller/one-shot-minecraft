import { usePlane } from '@react-three/cannon';
import { CHUNK_SIZE, RENDER_DISTANCE } from '../utils/constants';

/**
 * Invisible collision plane at y=0 that prevents players from falling through the world.
 *
 * This component creates a static physics plane using Cannon.js, positioned horizontally
 * at y=0. It covers an area larger than the render distance to ensure players always have
 * collision coverage. The plane is invisible (no mesh rendered) as it serves only as a
 * physics boundary - visual terrain is handled by separate components.
 *
 * The plane uses 'Static' type, meaning it participates in collision detection but is
 * not affected by physics forces or gravity. This is ideal for world geometry that
 * should not move.
 *
 * @returns null - this component registers physics state only, no visual elements.
 */
export function Ground(): React.ReactElement | null {
  usePlane(() => ({
    rotation: [-Math.PI / 2, 0, 0],
    position: [0, 0, 0],
    type: 'Static',
    args: [CHUNK_SIZE * RENDER_DISTANCE * 2, CHUNK_SIZE * RENDER_DISTANCE * 2],
  }));

  return null;
}
