/**
 * Central re-export point for all Zustand stores.
 *
 * This file follows the pattern of aggregating all store hooks into a single
 * import location. Instead of importing from individual store files:
 *
 * ```typescript
 * // Don't do this:
 * import { useGameStore } from '../store/gameStore';
 * import { useInventoryStore } from '../store/inventoryStore';
 * ```
 *
 * Use this single import:
 *
 * ```typescript
 * // Do this:
 * import { useGameStore, useInventoryStore } from './hooks/useStore';
 * ```
 *
 * Benefits:
 * - Single import point for all stores
 * - Easier to track store usage across components
 * - Simplifies refactoring if store locations change
 * - Consistent import pattern throughout the codebase
 */

// Store hooks
export { useGameStore } from '../store/gameStore';
export { useInventoryStore } from '../store/inventoryStore';

// Store types
export type { GameStore, Block, BlockKey, ChunkData, ChunkKey } from '../store/gameStore';
export type { InventoryStore, InventorySlot } from '../store/inventoryStore';

// Utility functions
export { createBlockKey, createChunkKey, generateSeed } from '../store/gameStore';
