import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useSphere } from '@react-three/cannon';
import { PointerLockControls } from '@react-three/drei';
import type { PointerLockControls as PointerLockControlsImpl } from 'three-stdlib';
import { Vector3, Mesh, BufferGeometry, Material } from 'three';
import { useKeyboard } from '../hooks/useKeyboard';
import { useGameStore } from '../hooks/useStore';
import { PLAYER_HEIGHT, PLAYER_RADIUS, WORLD_HEIGHT } from '../utils/constants';

/**
 * Movement speed in world units per second.
 * Controls how fast the player moves with WASD keys.
 */
const MOVE_SPEED: number = 5;

/**
 * Jump impulse magnitude applied when player presses Space.
 * Higher values result in higher jumps.
 */
const JUMP_FORCE: number = 8;

/**
 * Threshold for determining if the player is on the ground.
 * Player is considered grounded when vertical velocity is below this value.
 */
const GROUND_VELOCITY_THRESHOLD: number = 0.1;

/**
 * Minimum Y position below which the player is considered to have fallen off the world.
 * Used for respawn logic.
 */
const MIN_Y_POSITION: number = -50;

/**
 * First-person player controller with physics-based movement.
 *
 * This component implements a complete first-person controller using:
 * - Cannon physics for collision detection and gravity
 * - PointerLockControls for mouse-look camera control
 * - WASD movement relative to camera direction
 * - Jump with ground detection
 *
 * The player spawns at position (8, 20, 8) and falls due to gravity.
 * Movement is only enabled when pointer lock is active (click to capture mouse).
 *
 * @remarks
 * The physics body is a sphere with the specified radius and mass.
 * Camera position is synced to the physics body each frame.
 * Jump is only allowed when the player is on the ground (vertical velocity near zero).
 *
 * @example
 * ```tsx
 * // In your scene:
 * <Physics gravity={[0, -30, 0]}>
 *   <Player />
 *   <Ground />
 * </Physics>
 * ```
 */
export function Player(): JSX.Element {
  const { keys } = useKeyboard();
  const blocks = useGameStore((state) => state.blocks);
  const controlsRef = useRef<PointerLockControlsImpl>(null);

  // Track pointer lock state
  const isLocked = useRef<boolean>(false);

  // Create physics sphere for the player body
  // Type as Mesh for compatibility with the mesh element
  const [ref, api] = useSphere<Mesh<BufferGeometry, Material>>(() => ({
    mass: 80,
    position: [8, 20, 8],
    args: [PLAYER_RADIUS],
    material: {
      friction: 0.1,
    },
    linearDamping: 0.9,
    fixedRotation: true,
  }));

  // Store current velocity for ground detection
  const velocity = useRef<[number, number, number]>([0, 0, 0]);

  // Store current position for camera sync
  const position = useRef<[number, number, number]>([8, 20, 8]);

  // Subscribe to velocity changes
  useEffect(() => {
    const unsubscribeVelocity = api.velocity.subscribe((v) => {
      velocity.current = v;
    });
    const unsubscribePosition = api.position.subscribe((p) => {
      position.current = p;
    });

    return () => {
      unsubscribeVelocity();
      unsubscribePosition();
    };
  }, [api.velocity, api.position]);

  // Handle pointer lock change events
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const handleLock = (): void => {
      isLocked.current = true;
    };

    const handleUnlock = (): void => {
      isLocked.current = false;
    };

    controls.addEventListener('lock', handleLock);
    controls.addEventListener('unlock', handleUnlock);

    return () => {
      controls.removeEventListener('lock', handleLock);
      controls.removeEventListener('unlock', handleUnlock);
    };
  }, []);

  // Movement direction vector (reused each frame)
  const direction = useRef(new Vector3());
  const frontVector = useRef(new Vector3());
  const sideVector = useRef(new Vector3());

  useFrame(() => {
    // Keep the player body above terrain at the current X/Z column.
    const groundY = getColumnSurfaceY(position.current[0], position.current[2], blocks);
    if (groundY !== null && velocity.current[1] <= 0) {
      const minCenterY = groundY + PLAYER_RADIUS;
      if (position.current[1] < minCenterY) {
        position.current[1] = minCenterY;
        velocity.current[1] = 0;
        api.position.set(position.current[0], minCenterY, position.current[2]);
        api.velocity.set(velocity.current[0], 0, velocity.current[2]);
      }
    }

    // Sync camera position with physics body
    // Camera should be at eye level (physics body center + height offset)
    const controls = controlsRef.current;
    if (controls) {
      const cameraObject = controls.getObject();
      cameraObject.position.set(
        position.current[0],
        position.current[1] + PLAYER_HEIGHT / 2,
        position.current[2]
      );
    }

    // Only process movement when pointer is locked
    if (!isLocked.current) return;

    // Calculate movement direction from key presses
    const moveForward = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
    const moveRight = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);

    if (!controls) return;

    // Calculate front vector based on camera yaw only (no pitch for movement)
    frontVector.current
      .set(0, 0, -moveForward)
      .applyQuaternion(controls.getObject().quaternion);

    // Zero out Y component to prevent flying when looking up/down
    frontVector.current.y = 0;
    frontVector.current.normalize();

    // Calculate side vector relative to camera yaw
    sideVector.current
      .set(moveRight, 0, 0)
      .applyQuaternion(controls.getObject().quaternion);
    sideVector.current.y = 0;
    sideVector.current.normalize();

    // Combine front and side movement
    direction.current.copy(frontVector.current).add(sideVector.current);

    if (direction.current.lengthSq() > 0) {
      direction.current.normalize().multiplyScalar(MOVE_SPEED);
    }

    // Apply horizontal velocity
    api.velocity.set(direction.current.x, velocity.current[1], direction.current.z);

    // Check if player should jump
    const isOnGround = Math.abs(velocity.current[1]) < GROUND_VELOCITY_THRESHOLD;

    if (keys.Space && isOnGround) {
      api.velocity.set(velocity.current[0], JUMP_FORCE, velocity.current[2]);
    }

    // Respawn if fallen below world
    if (position.current[1] < MIN_Y_POSITION) {
      api.position.set(8, 20, 8);
      api.velocity.set(0, 0, 0);
    }
  });

  return (
    <>
      <PointerLockControls ref={controlsRef} />
      {/* Invisible mesh for physics collision - player body follows this */}
      <mesh ref={ref}>
        <sphereGeometry args={[PLAYER_RADIUS, 16, 16]} />
        <meshBasicMaterial visible={false} />
      </mesh>
    </>
  );
}

/**
 * Returns the highest solid surface Y value for a world X/Z column.
 *
 * @param worldX - World X coordinate.
 * @param worldZ - World Z coordinate.
 * @param blocks - Game world block map.
 * @returns Surface Y coordinate (top face) or null if no blocks exist in the column.
 */
function getColumnSurfaceY(
  worldX: number,
  worldZ: number,
  blocks: Map<string, { type: string }>
): number | null {
  const blockX = Math.floor(worldX);
  const blockZ = Math.floor(worldZ);

  for (let y = WORLD_HEIGHT; y >= 0; y--) {
    const block = blocks.get(`${blockX},${y},${blockZ}`);
    if (block && block.type !== 'air') {
      return y + 1;
    }
  }

  return null;
}
