import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Euler, Mesh, Quaternion, Vector3 } from 'three';
import { useInventoryStore } from '../hooks/useStore';
import { HAND_ACTION_EVENT, HandActionDetail } from '../utils/handEvents';
import { getBlockDefinition } from '../utils/blocks';

/**
 * Forward offset from camera for the first-person hand mesh.
 */
const HAND_FORWARD_OFFSET = 0.36;

/**
 * Right offset from camera for the first-person hand mesh.
 */
const HAND_RIGHT_OFFSET = 0.21;

/**
 * Downward offset from camera for the first-person hand mesh.
 */
const HAND_DOWN_OFFSET = -0.22;

/**
 * Right-hand tilt in radians to approximate Minecraft-like POV hand pose.
 */
const HAND_TILT_EULER = new Euler(-0.45, 0.25, -0.35);

/**
 * Speed at which the hand responds to new swing targets.
 */
const SWING_ACCELERATION = 26;

/**
 * Speed at which hand swing target decays back to idle.
 */
const SWING_DECAY = 18;

/**
 * Additional forward offset for held block relative to the hand.
 */
const HELD_BLOCK_FORWARD_OFFSET = -0.05;

/**
 * Additional right offset for held block relative to the hand.
 */
const HELD_BLOCK_RIGHT_OFFSET = -0.07;

/**
 * Additional up offset for held block relative to the hand.
 */
const HELD_BLOCK_UP_OFFSET = 0.06;

/**
 * Fixed held-block orientation offset.
 */
const HELD_BLOCK_TILT_EULER = new Euler(0.1, 0.55, 0.1);

/**
 * Renders a simple Minecraft-style first-person hand in camera space.
 *
 * The hand is visible only while pointer lock is active and follows camera
 * position and orientation each frame, providing a first-person held-item feel.
 *
 * @returns A camera-anchored hand mesh.
 */
export function FirstPersonHand(): JSX.Element {
  const { camera } = useThree();
  const handRef = useRef<Mesh>(null);
  const heldBlockRef = useRef<Mesh>(null);
  const selectedSlotData = useInventoryStore(
    (state) => state.slots[state.selectedSlot]
  );
  const heldBlockType = selectedSlotData?.type ?? '';
  const hasHeldBlock = Boolean(selectedSlotData && selectedSlotData.count > 0 && heldBlockType !== '');
  const heldBlockColor = getBlockDefinition(heldBlockType).color;
  const forward = useMemo(() => new Vector3(), []);
  const right = useMemo(() => new Vector3(), []);
  const up = useMemo(() => new Vector3(), []);
  const tiltQuaternion = useMemo(
    () => new Quaternion().setFromEuler(HAND_TILT_EULER),
    []
  );
  const blockTiltQuaternion = useMemo(
    () => new Quaternion().setFromEuler(HELD_BLOCK_TILT_EULER),
    []
  );
  const swingEuler = useMemo(() => new Euler(0, 0, 0), []);
  const swingQuaternion = useMemo(() => new Quaternion(), []);
  const swingValue = useRef<number>(0);
  const swingTarget = useRef<number>(0);

  useEffect(() => {
    /**
     * Handles gameplay hand action events.
     *
     * @param event - Browser event carrying a hand action payload.
     */
    const handleHandAction = (event: Event): void => {
      const customEvent = event as CustomEvent<HandActionDetail>;
      const actionType = customEvent.detail?.type;

      if (actionType === 'break') {
        swingTarget.current = Math.max(swingTarget.current, 1);
        return;
      }

      if (actionType === 'place') {
        swingTarget.current = Math.max(swingTarget.current, 0.75);
      }
    };

    window.addEventListener(HAND_ACTION_EVENT, handleHandAction);
    return () => {
      window.removeEventListener(HAND_ACTION_EVENT, handleHandAction);
    };
  }, []);

  useFrame((_, delta) => {
    const hand = handRef.current;
    const heldBlock = heldBlockRef.current;
    if (!hand || !heldBlock) {
      return;
    }

    const isPointerLocked = document.pointerLockElement !== null;
    hand.visible = isPointerLocked;
    heldBlock.visible = isPointerLocked && hasHeldBlock;

    if (!isPointerLocked) {
      return;
    }

    // Smoothly move current swing value toward the target.
    const approachFactor = Math.min(1, delta * SWING_ACCELERATION);
    swingValue.current += (swingTarget.current - swingValue.current) * approachFactor;

    // Exponential decay to bring target back to idle.
    swingTarget.current *= Math.exp(-delta * SWING_DECAY);
    if (swingTarget.current < 0.001) {
      swingTarget.current = 0;
    }

    const swing = swingValue.current;

    forward.set(0, 0, -1).applyQuaternion(camera.quaternion);
    right.set(1, 0, 0).applyQuaternion(camera.quaternion);
    up.set(0, 1, 0).applyQuaternion(camera.quaternion);

    hand.position
      .copy(camera.position)
      .addScaledVector(forward, HAND_FORWARD_OFFSET - swing * 0.11)
      .addScaledVector(right, HAND_RIGHT_OFFSET - swing * 0.045)
      .addScaledVector(up, HAND_DOWN_OFFSET - swing * 0.05);

    swingEuler.set(-0.55 * swing, -0.2 * swing, -0.45 * swing);
    swingQuaternion.setFromEuler(swingEuler);

    hand.quaternion.copy(camera.quaternion).multiply(tiltQuaternion).multiply(swingQuaternion);

    heldBlock.position
      .copy(hand.position)
      .addScaledVector(forward, HELD_BLOCK_FORWARD_OFFSET - swing * 0.03)
      .addScaledVector(right, HELD_BLOCK_RIGHT_OFFSET - swing * 0.025)
      .addScaledVector(up, HELD_BLOCK_UP_OFFSET - swing * 0.01);

    heldBlock.quaternion
      .copy(hand.quaternion)
      .multiply(blockTiltQuaternion);
  });

  return (
    <>
      <mesh ref={handRef} renderOrder={999}>
        <boxGeometry args={[0.14, 0.26, 0.14]} />
        <meshStandardMaterial
          color="#d2a679"
          roughness={0.8}
          metalness={0}
          depthTest={false}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={heldBlockRef} renderOrder={1000}>
        <boxGeometry args={[0.16, 0.16, 0.16]} />
        <meshStandardMaterial
          color={heldBlockColor}
          roughness={0.65}
          metalness={0}
          depthTest={false}
          depthWrite={false}
        />
      </mesh>
    </>
  );
}
