/**
 * Block definition utilities for Minecraft clone.
 *
 * Provides block type metadata including display colors for UI rendering.
 * Block types are identified by string keys matching the inventory system.
 */

/**
 * Represents the visual and behavioral properties of a block type.
 */
export interface BlockDefinition {
  /** Unique identifier for this block type */
  type: string;
  /** Display color for UI rendering (CSS color string) */
  color: string;
  /** Human-readable display name */
  name: string;
}

/**
 * Registry of all block definitions.
 * Maps block type strings to their visual and behavioral properties.
 */
const BLOCK_DEFINITIONS: Record<string, BlockDefinition> = {
  grass: {
    type: 'grass',
    color: '#4CAF50',
    name: 'Grass',
  },
  dirt: {
    type: 'dirt',
    color: '#8B4513',
    name: 'Dirt',
  },
  stone: {
    type: 'stone',
    color: '#808080',
    name: 'Stone',
  },
  wood: {
    type: 'wood',
    color: '#A0522D',
    name: 'Wood',
  },
  leaves: {
    type: 'leaves',
    color: '#228B22',
    name: 'Leaves',
  },
  sand: {
    type: 'sand',
    color: '#F4D03F',
    name: 'Sand',
  },
  water: {
    type: 'water',
    color: '#1E90FF',
    name: 'Water',
  },
  cobblestone: {
    type: 'cobblestone',
    color: '#696969',
    name: 'Cobblestone',
  },
  planks: {
    type: 'planks',
    color: '#DEB887',
    name: 'Planks',
  },
};

/**
 * Empty slot definition for slots without items.
 */
const EMPTY_DEFINITION: BlockDefinition = {
  type: '',
  color: 'transparent',
  name: 'Empty',
};

/**
 * Retrieves the block definition for a given block type.
 *
 * @param type - The block type identifier string.
 * @returns The block definition containing color, name, and other metadata.
 *          Returns an empty definition if the type is not found or empty.
 *
 * @example
 * ```tsx
 * const def = getBlockDefinition('grass');
 * console.log(def.color); // '#4CAF50'
 * console.log(def.name);  // 'Grass'
 * ```
 *
 * @example
 * ```tsx
 * // Handle empty slots
 * const def = getBlockDefinition('');
 * console.log(def.color); // 'transparent'
 * ```
 */
export function getBlockDefinition(type: string): BlockDefinition {
  if (!type) {
    return EMPTY_DEFINITION;
  }
  return BLOCK_DEFINITIONS[type] ?? EMPTY_DEFINITION;
}
