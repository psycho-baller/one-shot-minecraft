/**
 * Number of blocks along one edge of a chunk.
 * Chunks are cubic sections of the world for efficient rendering and storage.
 */
export const CHUNK_SIZE: number = 16;

/**
 * Maximum build height in blocks.
 * Determines the vertical range where blocks can be placed.
 */
export const WORLD_HEIGHT: number = 32;

/**
 * Number of chunks to render in each direction from the player.
 * Higher values increase view distance but reduce performance.
 */
export const RENDER_DISTANCE: number = 4;

/**
 * Unit size of each block in world units.
 * One block is a 1x1x1 cube by default.
 */
export const BLOCK_SIZE: number = 1;

/**
 * Gravity acceleration in world units per second squared.
 * Negative value pulls objects downward.
 */
export const GRAVITY: number = -30;

/**
 * Height of the player's collision capsule in world units.
 * Represents the total vertical extent of the player body.
 */
export const PLAYER_HEIGHT: number = 1.8;

/**
 * Radius of the player's collision capsule in world units.
 * Used for horizontal collision detection with blocks.
 */
export const PLAYER_RADIUS: number = 0.3;

/**
 * Duration of a full day-night cycle in milliseconds.
 * Default is 5 minutes (300,000 ms).
 */
export const DAY_CYCLE_DURATION: number = 300000;

/**
 * Enumeration of all block types in the game.
 * Each type corresponds to a unique visual and behavioral block.
 */
export enum BlockType {
  /** Air block - empty space, non-solid. */
  AIR = 0,
  /** Grass block - surface block with grass on top. */
  GRASS = 1,
  /** Dirt block - common underground block. */
  DIRT = 2,
  /** Stone block - deep underground material. */
  STONE = 3,
  /** Wood block - from tree trunks. */
  WOOD = 4,
  /** Leaves block - foliage from trees. */
  LEAVES = 5,
  /** Sand block - found in deserts and beaches. */
  SAND = 6,
  /** Water block - liquid that flows. */
  WATER = 7,
}
