import { useLayoutEffect, useMemo, useRef } from 'react';
import { InstancedMesh, Object3D } from 'three';
import { useGameStore } from '../hooks/useStore';
import { getBlockDefinition } from '../utils/blocks';

/**
 * Tuple representing an instanced block position in world space.
 */
type BlockPosition = [number, number, number];

/**
 * Render batch metadata for a single block type.
 */
interface BlockBatch {
  /** Block type identifier in the store. */
  type: string;
  /** Display color for this block type. */
  color: string;
  /** Whether this block type should render with transparency. */
  transparent: boolean;
  /** World positions for all instances of this type. */
  positions: BlockPosition[];
}

/**
 * Neighbor position offsets used to determine exposed block faces.
 */
const NEIGHBOR_OFFSETS: ReadonlyArray<BlockPosition> = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
];

/**
 * Block types treated as transparent for visibility checks.
 */
const TRANSPARENT_TYPES = new Set<string>(['water', 'leaves']);

/**
 * Block types that should never be rendered as geometry.
 */
const EMPTY_TYPES = new Set<string>(['', 'air']);

/**
 * Renders world blocks using per-type instanced meshes.
 *
 * The component reads all blocks from the global game store and builds
 * render batches by block type. Only blocks with at least one exposed
 * neighbor direction are included, which removes most hidden interior
 * cubes while keeping updates simple and robust.
 *
 * @returns Instanced terrain meshes for the current world state.
 */
export function Terrain(): JSX.Element {
  const blocks = useGameStore((state) => state.blocks);

  const batches = useMemo<BlockBatch[]>(() => {
    const groupedPositions = new Map<string, BlockPosition[]>();

    blocks.forEach((block) => {
      if (EMPTY_TYPES.has(block.type)) {
        return;
      }

      if (!hasExposedFace(block.x, block.y, block.z, block.type, blocks)) {
        return;
      }

      const existing = groupedPositions.get(block.type);
      const position: BlockPosition = [block.x, block.y, block.z];

      if (existing) {
        existing.push(position);
        return;
      }

      groupedPositions.set(block.type, [position]);
    });

    const entries: BlockBatch[] = [];
    groupedPositions.forEach((positions, type) => {
      const definition = getBlockDefinition(type);
      entries.push({
        type,
        color: definition.color,
        transparent: TRANSPARENT_TYPES.has(type),
        positions,
      });
    });

    return entries;
  }, [blocks]);

  return (
    <group>
      {batches.map((batch) => (
        <TerrainBatch
          key={`${batch.type}-${batch.positions.length}`}
          color={batch.color}
          positions={batch.positions}
          transparent={batch.transparent}
        />
      ))}
    </group>
  );
}

/**
 * Instanced mesh renderer for one block type.
 *
 * @param props - Render configuration for one block batch.
 * @returns A configured instanced mesh for all positions in this batch.
 */
function TerrainBatch(props: {
  color: string;
  positions: BlockPosition[];
  transparent: boolean;
}): JSX.Element {
  const { color, positions, transparent } = props;
  const meshRef = useRef<InstancedMesh>(null);
  const dummyObject = useMemo(() => new Object3D(), []);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) {
      return;
    }

    positions.forEach((position, index) => {
      dummyObject.position.set(position[0] + 0.5, position[1] + 0.5, position[2] + 0.5);
      dummyObject.updateMatrix();
      mesh.setMatrixAt(index, dummyObject.matrix);
    });

    mesh.count = positions.length;
    mesh.instanceMatrix.needsUpdate = true;
  }, [positions, dummyObject]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, positions.length]}
      castShadow={!transparent}
      receiveShadow
      frustumCulled={false}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        color={color}
        transparent={transparent}
        opacity={getOpacity(transparent)}
      />
    </instancedMesh>
  );
}

/**
 * Builds a map key for a block coordinate.
 *
 * @param x - World X block coordinate.
 * @param y - World Y block coordinate.
 * @param z - World Z block coordinate.
 * @returns Store key in "x,y,z" format.
 */
function createBlockKey(x: number, y: number, z: number): string {
  return `${x},${y},${z}`;
}

/**
 * Returns whether a block has at least one visible face.
 *
 * @param blockX - World X block coordinate.
 * @param blockY - World Y block coordinate.
 * @param blockZ - World Z block coordinate.
 * @param blockType - Current block type identifier.
 * @param blocks - Complete world block map.
 * @returns True when this block should be rendered.
 */
function hasExposedFace(
  blockX: number,
  blockY: number,
  blockZ: number,
  blockType: string,
  blocks: Map<string, { type: string }>
): boolean {
  const isTransparentBlock = TRANSPARENT_TYPES.has(blockType);

  for (const offset of NEIGHBOR_OFFSETS) {
    const neighborKey = createBlockKey(blockX + offset[0], blockY + offset[1], blockZ + offset[2]);
    const neighbor = blocks.get(neighborKey);

    if (!neighbor || EMPTY_TYPES.has(neighbor.type)) {
      return true;
    }

    const neighborTransparent = TRANSPARENT_TYPES.has(neighbor.type);

    if (!isTransparentBlock && neighborTransparent) {
      return true;
    }

    if (isTransparentBlock && neighbor.type !== blockType) {
      return true;
    }
  }

  return false;
}

/**
 * Returns material opacity for transparent vs opaque block batches.
 *
 * @param transparent - Whether the block type is transparent.
 * @returns Opacity in range [0, 1].
 */
function getOpacity(transparent: boolean): number {
  if (!transparent) {
    return 1;
  }

  return 0.7;
}
