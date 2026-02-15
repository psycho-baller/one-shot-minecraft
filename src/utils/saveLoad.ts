/**
 * @fileoverview Game save/load functionality using LocalStorage.
 *
 * Provides utilities for persisting and restoring game state including world seed,
 * player position, inventory, and block modifications. Uses JSON serialization.
 */

import { useGameStore, type Block } from '../store/gameStore';
import { useInventoryStore, type InventorySlot } from '../store/inventoryStore';
import type { Vector3 } from '../types';

/** LocalStorage key for saved game data. */
const SAVE_KEY = 'minecraft-browser-save';

/** Current save data version for migration support. */
const SAVE_VERSION = 1;

/**
 * Represents the complete saved game state.
 * All fields are serializable to JSON for simple storage.
 */
export interface GameState {
  /** World seed for terrain generation. Null if no world was initialized. */
  worldSeed: number | null;
  /** Whether the world was initialized when saved. */
  isWorldInitialized: boolean;
  /** Player position in world coordinates [x, y, z]. Null if not provided. */
  playerPosition: Vector3 | null;
  /** Inventory slot contents. */
  inventory: {
    slots: InventorySlot[];
    selectedSlot: number;
  };
  /** Player-placed or modified blocks. */
  blocks: SerializedBlock[];
  /** Timestamp when the save was created (ISO string). */
  savedAt: string;
  /** Version number for future migration support. */
  version: number;
}

/**
 * Serialized representation of a block for JSON storage.
 * Maps are not directly JSON-serializable, so blocks are stored as arrays.
 */
export interface SerializedBlock {
  x: number;
  y: number;
  z: number;
  type: string;
}

/**
 * Checks if LocalStorage is available and functional.
 * Handles cases where LocalStorage is disabled or throws errors.
 * @returns True if LocalStorage is available, false otherwise.
 */
function isLocalStorageAvailable(): boolean {
  try {
    const testKey = '__storage_test__';
    window.localStorage.setItem(testKey, testKey);
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

/**
 * Serializes the current game state to LocalStorage.
 *
 * Reads state from gameStore and inventoryStore, combines with provided player
 * position, and saves to LocalStorage as JSON. Blocks are converted from the
 * internal Map format to an array for JSON serialization.
 *
 * If LocalStorage is not available, this function silently does nothing.
 *
 * @param playerPosition - Optional player position [x, y, z] to save.
 *                         If not provided, playerPosition will be null in saved state.
 *
 * @example
 * ```typescript
 * saveGame([10.5, 20.0, -5.2]); // Save with player position
 * saveGame(); // Save without player position
 * ```
 */
export function saveGame(playerPosition?: Vector3): void {
  if (!isLocalStorageAvailable()) {
    console.warn('LocalStorage is not available. Game state could not be saved.');
    return;
  }

  const gameStore = useGameStore.getState();
  const inventoryStore = useInventoryStore.getState();

  // Convert blocks Map to array for JSON serialization
  const blocks: SerializedBlock[] = [];
  gameStore.blocks.forEach((block: Block) => {
    blocks.push({ x: block.x, y: block.y, z: block.z, type: block.type });
  });

  const gameState: GameState = {
    worldSeed: gameStore.worldSeed,
    isWorldInitialized: gameStore.isWorldInitialized,
    playerPosition: playerPosition ?? null,
    inventory: {
      slots: inventoryStore.slots,
      selectedSlot: inventoryStore.selectedSlot,
    },
    blocks,
    savedAt: new Date().toISOString(),
    version: SAVE_VERSION,
  };

  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(gameState));
  } catch (error) {
    console.error('Failed to save game state:', error);
  }
}

/**
 * Loads and deserializes game state from LocalStorage.
 *
 * Retrieves the previously saved game state from LocalStorage and parses it.
 * Returns null if no save exists, LocalStorage is unavailable, or parsing fails.
 *
 * Note: This function only returns the saved state; it does not automatically
 * apply it to the stores. Use restoreGameState() to apply the loaded state.
 *
 * @returns The saved GameState, or null if no valid save exists.
 *
 * @example
 * ```typescript
 * const savedState = loadGame();
 * if (savedState) {
 *   restoreGameState(savedState);
 * }
 * ```
 */
export function loadGame(): GameState | null {
  if (!isLocalStorageAvailable()) {
    console.warn('LocalStorage is not available. Game state could not be loaded.');
    return null;
  }

  try {
    const serialized = window.localStorage.getItem(SAVE_KEY);
    if (!serialized) {
      return null;
    }

    const gameState = JSON.parse(serialized) as GameState;

    if (gameState.version !== SAVE_VERSION) {
      console.warn(
        `Save version mismatch: expected ${SAVE_VERSION}, got ${gameState.version}.`
      );
    }

    return gameState;
  } catch (error) {
    console.error('Failed to load game state:', error);
    return null;
  }
}

/**
 * Checks whether a saved game exists in LocalStorage.
 *
 * Returns true if there is a valid save entry in LocalStorage, false otherwise.
 * This is a quick check that does not parse the save data.
 *
 * @returns True if a save exists, false otherwise.
 *
 * @example
 * ```typescript
 * if (hasSaveGame()) {
 *   const state = loadGame();
 * }
 * ```
 */
export function hasSaveGame(): boolean {
  if (!isLocalStorageAvailable()) {
    return false;
  }

  try {
    return window.localStorage.getItem(SAVE_KEY) !== null;
  } catch {
    return false;
  }
}

/**
 * Deletes the saved game from LocalStorage.
 *
 * Removes any previously saved game state. This action is permanent.
 * If no save exists or LocalStorage is unavailable, does nothing.
 *
 * @example
 * ```typescript
 * if (hasSaveGame()) {
 *   deleteSaveGame();
 * }
 * ```
 */
export function deleteSaveGame(): void {
  if (!isLocalStorageAvailable()) {
    return;
  }

  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch (error) {
    console.error('Failed to delete save game:', error);
  }
}

/**
 * Restores game state to the stores from a loaded GameState.
 *
 * Applies the loaded state to both gameStore and inventoryStore.
 * Player position is not restored automatically as it requires physics API access;
 * the caller must handle that separately.
 *
 * @param state - The GameState to restore (from loadGame()).
 *
 * @example
 * ```typescript
 * const state = loadGame();
 * if (state) {
 *   restoreGameState(state);
 *   // Then restore player position using physics API
 * }
 * ```
 */
export function restoreGameState(state: GameState): void {
  const gameStore = useGameStore.getState();
  const inventoryStore = useInventoryStore.getState();

  // Restore world seed
  if (state.worldSeed !== null) {
    gameStore.setWorldSeed(state.worldSeed);
  }

  // Restore blocks
  for (const block of state.blocks) {
    gameStore.addBlock({
      x: block.x,
      y: block.y,
      z: block.z,
      type: block.type,
    });
  }

  // Restore inventory
  if (state.inventory.slots.length > 0) {
    state.inventory.slots.forEach((slot, index) => {
      if (slot.type && slot.count > 0) {
        inventoryStore.addToSlot(index, slot.type, slot.count);
      }
    });
  }
  inventoryStore.setSelectedSlot(state.inventory.selectedSlot);
}
