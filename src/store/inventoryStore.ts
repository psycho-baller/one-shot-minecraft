import { create } from 'zustand';

/**
 * Represents a single inventory slot.
 */
export interface InventorySlot {
  /** Block type identifier */
  type: string;
  /** Number of items in this slot */
  count: number;
}

/**
 * Inventory store state interface.
 */
export interface InventoryStore {
  /** Array of inventory slots (index = slot position) */
  slots: InventorySlot[];
  /** Currently selected hotbar slot index */
  selectedSlot: number;
  /** Whether the inventory screen is currently open */
  inventoryOpen: boolean;
  /** Set the selected hotbar slot */
  setSelectedSlot: (index: number) => void;
  /** Add items to a slot */
  addToSlot: (index: number, type: string, count: number) => void;
  /** Remove items from a slot */
  removeFromSlot: (index: number, count: number) => void;
  /** Get the currently selected slot data */
  getSelectedSlotData: () => InventorySlot | undefined;
  /** Initialize inventory with default items */
  initializeInventory: () => void;
  /** Toggle the inventory screen open/closed */
  toggleInventory: () => void;
  /** Close the inventory screen */
  closeInventory: () => void;
  /**
   * Close inventory if open when Escape is pressed.
   * Returns true if inventory was closed, false if it was already closed.
   * Used by keyboard handler to determine if pointer lock should be released.
   * @returns {boolean} True if inventory was closed, false otherwise.
   */
  closeInventoryOnEscape: () => boolean;
}

/** Number of slots in the inventory */
const INVENTORY_SIZE = 9;

/** Default inventory layout with slot 1 intentionally empty (hand only). */
const DEFAULT_SLOTS: InventorySlot[] = [
  { type: '', count: 0 },
  { type: 'grass', count: 64 },
  { type: 'dirt', count: 64 },
  { type: 'stone', count: 64 },
  { type: 'wood', count: 64 },
  { type: 'leaves', count: 64 },
  { type: 'sand', count: 64 },
  { type: 'water', count: 64 },
  { type: 'planks', count: 64 },
];

/**
 * Zustand store for player inventory state.
 * Manages inventory slots and selected hotbar position.
 */
export const useInventoryStore = create<InventoryStore>((set, get) => ({
  slots: [],
  selectedSlot: 0,
  inventoryOpen: false,

  setSelectedSlot: (index: number): void => {
    if (index >= 0 && index < INVENTORY_SIZE) {
      set({ selectedSlot: index });
    }
  },

  addToSlot: (index: number, type: string, count: number): void => {
    set((state) => {
      const newSlots = [...state.slots];
      const slot = newSlots[index];

      if (slot) {
        if (slot.type === type) {
          newSlots[index] = { ...slot, count: slot.count + count };
        } else if (slot.type === '' || slot.count <= 0) {
          newSlots[index] = { type, count };
        }
      } else {
        newSlots[index] = { type, count };
      }
      return { slots: newSlots };
    });
  },

  removeFromSlot: (index: number, count: number): void => {
    set((state) => {
      const newSlots = [...state.slots];
      const slot = newSlots[index];
      if (slot) {
        const newCount = slot.count - count;
        if (newCount <= 0) {
          newSlots[index] = { type: '', count: 0 };
        } else {
          newSlots[index] = { ...slot, count: newCount };
        }
      }
      return { slots: newSlots };
    });
  },

  getSelectedSlotData: (): InventorySlot | undefined => {
    const state = get();
    return state.slots[state.selectedSlot];
  },

  initializeInventory: (): void => {
    const defaultSlots: InventorySlot[] = DEFAULT_SLOTS.map((slot) => ({ ...slot }));
    set({ slots: defaultSlots, selectedSlot: 0 });
  },

  toggleInventory: (): void => {
    set((state) => ({ inventoryOpen: !state.inventoryOpen }));
  },

  closeInventory: (): void => {
    set({ inventoryOpen: false });
  },

  closeInventoryOnEscape: (): boolean => {
    const { inventoryOpen } = get();
    if (inventoryOpen) {
      set({ inventoryOpen: false });
      return true;
    }
    return false;
  },
}));
