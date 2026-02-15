/**
 * @fileoverview Utilities for mapping between block type strings and enums.
 *
 * The game store uses string identifiers for block types (e.g., 'grass', 'dirt'),
 * while the BlockType enum provides type-safe numeric identifiers. This module
 * provides conversion functions between these two representations.
 */

import { BlockType } from './constants';

/**
 * Maps a block type string from the store to the BlockType enum.
 *
 * The store uses lowercase string identifiers like 'grass', 'dirt', etc.
 * This function converts them to the corresponding BlockType enum values
 * for type-safe comparisons and returns.
 *
 * Unknown types default to AIR.
 *
 * @param type - The string identifier from the game store.
 * @returns The corresponding BlockType enum value.
 *
 * @example
 * ```typescript
 * const blockType = mapStringToBlockType('grass'); // Returns BlockType.GRASS
 * const unknown = mapStringToBlockType('custom');  // Returns BlockType.AIR
 * ```
 */
export function mapStringToBlockType(type: string): BlockType {
  const typeMap: Record<string, BlockType> = {
    grass: BlockType.GRASS,
    dirt: BlockType.DIRT,
    stone: BlockType.STONE,
    wood: BlockType.WOOD,
    leaves: BlockType.LEAVES,
    sand: BlockType.SAND,
    water: BlockType.WATER,
    cobblestone: BlockType.STONE,
    planks: BlockType.WOOD,
  };

  return typeMap[type.toLowerCase()] ?? BlockType.AIR;
}

/**
 * Maps a BlockType enum value to the string type used in the store.
 *
 * Converts the numeric BlockType enum to the lowercase string identifier
 * expected by the game store and inventory system.
 *
 * Unknown types default to 'air'.
 *
 * @param type - The BlockType enum value.
 * @returns The corresponding string identifier for the store.
 *
 * @example
 * ```typescript
 * const typeString = mapBlockTypeToString(BlockType.GRASS); // Returns 'grass'
 * const air = mapBlockTypeToString(BlockType.AIR);          // Returns 'air'
 * ```
 */
export function mapBlockTypeToString(type: BlockType): string {
  const typeMap: Record<BlockType, string> = {
    [BlockType.AIR]: 'air',
    [BlockType.GRASS]: 'grass',
    [BlockType.DIRT]: 'dirt',
    [BlockType.STONE]: 'stone',
    [BlockType.WOOD]: 'wood',
    [BlockType.LEAVES]: 'leaves',
    [BlockType.SAND]: 'sand',
    [BlockType.WATER]: 'water',
  };

  return typeMap[type] ?? 'air';
}
