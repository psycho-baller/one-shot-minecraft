/**
 * @fileoverview Hook for block breaking and placing interactions.
 *
 * Provides raycasting-based block selection and manipulation using the camera
 * as the player's viewpoint. Supports breaking blocks (removing from world,
 * adding to inventory) and placing blocks (from inventory to world).
 */

import { useThree } from '@react-three/fiber';
import { useCallback, useMemo } from 'react';
import * as THREE from 'three';
import { useGameStore, useInventoryStore } from './useStore';
import { BlockType, PLAYER_HEIGHT, PLAYER_RADIUS } from '../utils/constants';
import { mapStringToBlockType, mapBlockTypeToString } from '../utils/blockMapping';

/** Maximum distance from the player to interact with blocks. */
const MAX_INTERACTION_DISTANCE = 5;

/** Step size for raycasting through the voxel grid. */
const RAY_STEP_SIZE = 0.1;

/** Represents a block that the player is targeting. */
export interface TargetBlock {
  /** The block's world position as [x, y, z] coordinates. */
  position: [number, number, number];
  /** The type of the block. */
  block: BlockType;
  /** The face normal where the ray hit, used for placing adjacent blocks. */
  hitNormal: [number, number, number];
}

/** Return type for the useBlockInteraction hook. */
export interface BlockInteraction {
  /** Finds the block the player is currently looking at within range. */
  getTargetBlock: () => TargetBlock | null;
  /** Breaks the targeted block and adds it to inventory. */
  breakBlock: () => void;
  /** Places the selected inventory block adjacent to the target block face. */
  placeBlock: () => void;
}

/**
 * Hook for handling block breaking and placing interactions.
 *
 * Uses raycasting from the camera to determine which block the player
 * is looking at. The camera acts as the player's viewpoint in first-person
 * perspective, so the camera position represents the player's eye level.
 *
 * **Raycasting Approach:**
 * Steps along a ray from the camera in the look direction, checking each
 * position for the presence of a block in the game store. This "voxel raycast"
 * works without requiring actual mesh objects in the scene.
 *
 * **Player Collision:**
 * When placing blocks, checks if the placement position would intersect
 * with the player's bounding box (using PLAYER_HEIGHT and PLAYER_RADIUS
 * constants). Prevents placing blocks inside the player.
 *
 * @returns Object with getTargetBlock, breakBlock, and placeBlock functions.
 */
export function useBlockInteraction(): BlockInteraction {
  const { camera } = useThree();
  const { blocks, removeBlock, addBlock } = useGameStore();
  const { selectedSlot, addToSlot, removeFromSlot, getSelectedSlotData } =
    useInventoryStore();

  /** Gets the camera's world position. */
  const getCameraPosition = useCallback((): THREE.Vector3 => {
    const position = new THREE.Vector3();
    camera.getWorldPosition(position);
    return position;
  }, [camera]);

  /** Gets the camera's look direction as a normalized vector. */
  const getCameraDirection = useCallback((): THREE.Vector3 => {
    const direction = new THREE.Vector3();
    camera.getWorldDirection(direction);
    return direction;
  }, [camera]);

  /** Converts a world position to block grid coordinates. */
  const worldToBlockCoords = useCallback(
    (worldPos: THREE.Vector3): [number, number, number] => [
      Math.floor(worldPos.x),
      Math.floor(worldPos.y),
      Math.floor(worldPos.z),
    ],
    []
  );

  /** Checks if a block exists at the given grid coordinates. */
  const getBlockAt = useCallback(
    (x: number, y: number, z: number): string | null => {
      const key = `${x},${y},${z}`;
      const block = blocks.get(key);
      return block ? block.type : null;
    },
    [blocks]
  );

  /** Calculates the hit normal based on which block face was hit. */
  const calculateHitNormal = useCallback(
    (
      blockX: number,
      blockY: number,
      blockZ: number,
      hitPoint: THREE.Vector3
    ): [number, number, number] => {
      const centerX = blockX + 0.5;
      const centerY = blockY + 0.5;
      const centerZ = blockZ + 0.5;

      const faces: { normal: [number, number, number]; distance: number }[] = [
        { normal: [1, 0, 0], distance: Math.abs(hitPoint.x - (centerX + 0.5)) },
        { normal: [-1, 0, 0], distance: Math.abs(hitPoint.x - (centerX - 0.5)) },
        { normal: [0, 1, 0], distance: Math.abs(hitPoint.y - (centerY + 0.5)) },
        { normal: [0, -1, 0], distance: Math.abs(hitPoint.y - (centerY - 0.5)) },
        { normal: [0, 0, 1], distance: Math.abs(hitPoint.z - (centerZ + 0.5)) },
        { normal: [0, 0, -1], distance: Math.abs(hitPoint.z - (centerZ - 0.5)) },
      ];

      faces.sort((a, b) => a.distance - b.distance);
      const closestFace = faces[0];
      return closestFace ? closestFace.normal : [0, 1, 0];
    },
    []
  );

  /** Checks if a position would intersect with the player's bounding box. */
  const wouldIntersectPlayer = useCallback(
    (blockX: number, blockY: number, blockZ: number): boolean => {
      const cameraPos = getCameraPosition();
      const eyeOffset = 1.62;
      const playerFeetY = cameraPos.y - eyeOffset;

      // Player AABB
      const pMinX = cameraPos.x - PLAYER_RADIUS;
      const pMaxX = cameraPos.x + PLAYER_RADIUS;
      const pMinY = playerFeetY;
      const pMaxY = playerFeetY + PLAYER_HEIGHT;
      const pMinZ = cameraPos.z - PLAYER_RADIUS;
      const pMaxZ = cameraPos.z + PLAYER_RADIUS;

      // Block AABB intersection test
      return (
        pMinX < blockX + 1 &&
        pMaxX > blockX &&
        pMinY < blockY + 1 &&
        pMaxY > blockY &&
        pMinZ < blockZ + 1 &&
        pMaxZ > blockZ
      );
    },
    [getCameraPosition]
  );

  /** Performs a voxel raycast to find the targeted block. */
  const performRaycast = useCallback(():
    | { position: [number, number, number]; hitPoint: THREE.Vector3 }
    | null => {
    const origin = getCameraPosition();
    const direction = getCameraDirection();
    const visited = new Set<string>();

    for (let d = 0; d <= MAX_INTERACTION_DISTANCE; d += RAY_STEP_SIZE) {
      const point = origin.clone().addScaledVector(direction, d);
      const [bx, by, bz] = worldToBlockCoords(point);
      const key = `${bx},${by},${bz}`;

      if (visited.has(key)) continue;
      visited.add(key);

      if (getBlockAt(bx, by, bz) !== null) {
        return { position: [bx, by, bz], hitPoint: point };
      }
    }
    return null;
  }, [getCameraPosition, getCameraDirection, worldToBlockCoords, getBlockAt]);

  /** Gets the block the player is currently looking at. */
  const getTargetBlock = useCallback((): TargetBlock | null => {
    const hit = performRaycast();
    if (!hit) return null;

    const [bx, by, bz] = hit.position;
    const blockType = getBlockAt(bx, by, bz);
    if (!blockType) return null;

    const hitNormal = calculateHitNormal(bx, by, bz, hit.hitPoint);
    return {
      position: [bx, by, bz],
      block: mapStringToBlockType(blockType),
      hitNormal,
    };
  }, [performRaycast, getBlockAt, calculateHitNormal]);

  /** Breaks the targeted block and adds it to inventory. */
  const breakBlock = useCallback((): void => {
    const target = getTargetBlock();
    if (!target || target.block === BlockType.AIR) return;

    const [bx, by, bz] = target.position;
    removeBlock(bx, by, bz);
    addToSlot(selectedSlot, mapBlockTypeToString(target.block), 1);
  }, [getTargetBlock, removeBlock, addToSlot, selectedSlot]);

  /** Places the selected inventory block adjacent to the target. */
  const placeBlock = useCallback((): void => {
    const target = getTargetBlock();
    if (!target) return;

    const slotData = getSelectedSlotData();
    if (!slotData || slotData.count <= 0) return;

    const [bx, by, bz] = target.position;
    const [nx, ny, nz] = target.hitNormal;
    const placeX = bx + nx;
    const placeY = by + ny;
    const placeZ = bz + nz;

    if (wouldIntersectPlayer(placeX, placeY, placeZ)) return;
    if (getBlockAt(placeX, placeY, placeZ) !== null) return;

    addBlock({ x: placeX, y: placeY, z: placeZ, type: slotData.type });
    removeFromSlot(selectedSlot, 1);
  }, [
    getTargetBlock,
    getSelectedSlotData,
    wouldIntersectPlayer,
    getBlockAt,
    addBlock,
    removeFromSlot,
    selectedSlot,
  ]);

  return useMemo(
    () => ({ getTargetBlock, breakBlock, placeBlock }),
    [getTargetBlock, breakBlock, placeBlock]
  );
}
