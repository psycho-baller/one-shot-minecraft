import { useEffect, useCallback } from 'react';
import { useInventoryStore } from '../hooks/useStore';
import { getBlockDefinition } from '../utils/blocks';
import { BlockIcon } from './BlockIcon';

/**
 * Inventory modal overlay component.
 *
 * Renders as a full-screen modal overlay when the inventory is open.
 * Displays all inventory slots in a grid layout, allowing players to
 * view and manage their collected blocks.
 *
 * **Inventory Controls:**
 * - Press `E` to toggle the inventory open/closed
 * - Click the background overlay to close the inventory
 *
 * **Visual Design:**
 * - Semi-transparent dark backdrop covering the entire viewport
 * - Centered inventory panel with a grid of item slots
 * - Each slot displays a voxel-style block icon and count
 * - Slot numbers shown for reference
 *
 * @returns {React.ReactElement | null} The inventory overlay component, or null if closed.
 *
 * @example
 * ```tsx
 * // Render inventory as an overlay alongside the 3D canvas
 * function GameUI() {
 *   return (
 *     <>
 *       <Canvas>{/* 3D scene *\/}</Canvas>
 *       <Inventory />
 *     </>
 *   );
 * }
 * ```
 */
export function Inventory(): React.ReactElement | null {
  const slots = useInventoryStore((state) => state.slots);
  const inventoryOpen = useInventoryStore((state) => state.inventoryOpen);
  const closeInventory = useInventoryStore((state) => state.closeInventory);
  const addToSlot = useInventoryStore((state) => state.addToSlot);
  const removeFromSlot = useInventoryStore((state) => state.removeFromSlot);

  /**
   * Handles keyboard events to close inventory on Escape or E key.
   */
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'e' || event.key === 'E') {
        closeInventory();
      }
    },
    [closeInventory]
  );

  // Set up keyboard listener when inventory is open
  useEffect(() => {
    if (inventoryOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
    return undefined;
  }, [inventoryOpen, handleKeyDown]);

  // Don't render if inventory is closed
  if (!inventoryOpen) {
    return null;
  }

  const woodSlotIndex = findSlotIndex(slots, 'wood');
  const planksSlotIndex = findSlotIndex(slots, 'planks');
  const emptySlotIndex = findEmptySlotIndex(slots);
  const canCraftPlanks = woodSlotIndex !== -1 && (planksSlotIndex !== -1 || emptySlotIndex !== -1);

  /**
   * Crafts 4 planks from 1 wood when resources and space are available.
   */
  const handleCraftPlanks = (): void => {
    if (!canCraftPlanks || woodSlotIndex === -1) {
      return;
    }

    const targetSlot = planksSlotIndex !== -1 ? planksSlotIndex : emptySlotIndex;
    if (targetSlot === -1) {
      return;
    }

    removeFromSlot(woodSlotIndex, 1);
    addToSlot(targetSlot, 'planks', 4);
  };

  return (
    <div style={backdropStyle} onClick={closeInventory}>
      <div style={panelStyle} onClick={(e) => e.stopPropagation()}>
        <h2 style={titleStyle}>Inventory</h2>
        <div style={gridStyle}>
          {Array.from({ length: 9 }, (_, index) => {
            const slot = slots[index];
            const blockDef = slot ? getBlockDefinition(slot.type) : getBlockDefinition('');
            const hasItem = slot && slot.count > 0;

            return (
              <div
                key={index}
                style={{
                  ...slotStyle,
                  backgroundColor: 'rgba(60, 60, 60, 0.8)',
                }}
                role="gridcell"
                aria-label={`Inventory slot ${index + 1}${hasItem ? `: ${blockDef.name} x${slot.count}` : ': empty'}`}
              >
                {hasItem && <BlockIcon type={slot.type} size={28} />}
                {hasItem && (
                  <span style={countStyle}>
                    {slot.count}
                  </span>
                )}
                <span style={slotNumberStyle}>{index + 1}</span>
              </div>
            );
          })}
        </div>
        <div style={craftingSectionStyle}>
          <h3 style={craftingTitleStyle}>Crafting</h3>
          <button
            type="button"
            style={{
              ...craftButtonStyle,
              opacity: canCraftPlanks ? 1 : 0.5,
              cursor: canCraftPlanks ? 'pointer' : 'not-allowed',
            }}
            disabled={!canCraftPlanks}
            onClick={handleCraftPlanks}
          >
            1 Wood {'->'} 4 Planks
          </button>
        </div>
        <p style={hintStyle}>Press E or Escape to close</p>
      </div>
    </div>
  );
}

/**
 * Finds the first slot index containing the requested block type.
 *
 * @param slots - Inventory slot list.
 * @param type - Block type to search for.
 * @returns Matching slot index, or -1 if no matching slot exists.
 */
function findSlotIndex(
  slots: Array<{ type: string; count: number }>,
  type: string
): number {
  return slots.findIndex((slot) => slot.type === type && slot.count > 0);
}

/**
 * Finds the first available empty slot.
 *
 * @param slots - Inventory slot list.
 * @returns Empty slot index, or -1 when inventory has no free slot.
 */
function findEmptySlotIndex(slots: Array<{ type: string; count: number }>): number {
  return slots.findIndex((slot) => slot.type === '' || slot.count <= 0);
}

/**
 * Backdrop style covering the full viewport.
 * Uses high z-index to appear above all other UI elements.
 */
const backdropStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100vw',
  height: '100vh',
  backgroundColor: 'rgba(0, 0, 0, 0.7)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 100,
  pointerEvents: 'auto',
};

/**
 * Inventory panel style.
 * Centered container with dark background and rounded corners.
 */
const panelStyle: React.CSSProperties = {
  backgroundColor: 'rgba(30, 30, 30, 0.95)',
  padding: '24px',
  borderRadius: '12px',
  border: '2px solid rgba(255, 255, 255, 0.2)',
  minWidth: '500px',
};

/**
 * Title style for the inventory heading.
 */
const titleStyle: React.CSSProperties = {
  margin: '0 0 16px 0',
  color: '#ffffff',
  fontSize: '24px',
  fontWeight: 'bold',
  textAlign: 'center',
};

/**
 * Grid layout style for inventory slots.
 */
const gridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(9, 50px)',
  gap: '4px',
  justifyContent: 'center',
};

/**
 * Individual slot style.
 * Fixed size with border and centered content.
 */
const slotStyle: React.CSSProperties = {
  width: '50px',
  height: '50px',
  border: '2px solid rgba(255, 255, 255, 0.3)',
  borderRadius: '4px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  position: 'relative',
  boxSizing: 'border-box',
};

/**
 * Item count display style.
 * Positioned in the bottom-right corner of the slot.
 */
const countStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: '2px',
  right: '4px',
  fontSize: '12px',
  fontWeight: 'bold',
  color: '#ffffff',
  textShadow: '1px 1px 1px #000000',
};

/**
 * Slot number indicator style.
 * Small number in the top-left corner showing the slot position.
 */
const slotNumberStyle: React.CSSProperties = {
  position: 'absolute',
  top: '2px',
  left: '4px',
  fontSize: '10px',
  color: 'rgba(255, 255, 255, 0.5)',
};

/**
 * Hint text style for closing instructions.
 */
const hintStyle: React.CSSProperties = {
  margin: '16px 0 0 0',
  color: 'rgba(255, 255, 255, 0.5)',
  fontSize: '12px',
  textAlign: 'center',
};

const craftingSectionStyle: React.CSSProperties = {
  marginTop: '16px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '8px',
};

const craftingTitleStyle: React.CSSProperties = {
  margin: 0,
  color: '#ffffff',
  fontSize: '14px',
  fontWeight: 600,
};

const craftButtonStyle: React.CSSProperties = {
  border: '1px solid rgba(255, 255, 255, 0.35)',
  backgroundColor: 'rgba(255, 255, 255, 0.12)',
  color: '#ffffff',
  borderRadius: '6px',
  padding: '8px 12px',
  fontSize: '12px',
};
