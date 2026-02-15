import { useEffect, useCallback } from 'react';
import { useInventoryStore } from '../hooks/useStore';
import { getBlockDefinition } from '../utils/blocks';
import { BlockIcon } from './BlockIcon';

/**
 * Hotbar UI component displaying 9 quick-access inventory slots.
 *
 * Renders at the bottom-center of the screen as a fixed overlay on top of
 * the 3D scene. Each slot displays a voxel-style block icon and count. The selected
 * slot is highlighted with a brighter border.
 *
 * **Hotbar Controls:**
 * - Keys `1` through `9` select the corresponding hotbar slot (1 = first slot, 9 = last slot)
 * - The selected slot determines which block type is placed when right-clicking
 * - Slot icons represent the block type stored in that slot
 *
 * **Visual Design:**
 * - Semi-transparent dark background behind slots
 * - CSS Grid layout for consistent slot spacing
 * - Selected slot has a white highlight border
 * - Block count displayed in the bottom-right corner of each slot
 *
 * @returns {React.ReactElement} The hotbar overlay component.
 *
 * @example
 * ```tsx
 * // Render hotbar as an overlay alongside the 3D canvas
 * function GameUI() {
 *   return (
 *     <>
 *       <Canvas>{/* 3D scene *\/}</Canvas>
 *       <Hotbar />
 *     </>
 *   );
 * }
 * ```
 */
export function Hotbar(): React.ReactElement {
  const slots = useInventoryStore((state) => state.slots);
  const selectedSlot = useInventoryStore((state) => state.selectedSlot);
  const setSelectedSlot = useInventoryStore((state) => state.setSelectedSlot);

  /**
   * Handles keyboard events for hotbar slot selection.
   * Keys 1-9 map to slots 0-8 respectively.
   */
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      // Digit1 through Digit9 map to slots 0-8
      const digitMatch = event.code.match(/^Digit([1-9])$/);
      if (digitMatch && digitMatch[1]) {
        const slotIndex = parseInt(digitMatch[1], 10) - 1;
        setSelectedSlot(slotIndex);
      }
    },
    [setSelectedSlot]
  );

  // Set up keyboard listener for slot selection
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  return (
    <div style={containerStyle}>
      <div style={hotbarStyle}>
        {Array.from({ length: 9 }, (_, index) => {
          const slot = slots[index];
          const blockDef = slot ? getBlockDefinition(slot.type) : getBlockDefinition('');
          const isSelected = index === selectedSlot;
          const hasItem = slot && slot.count > 0;

          return (
            <div
              key={index}
              style={{
                ...slotStyle,
                borderColor: isSelected ? '#ffffff' : '#555555',
                borderWidth: isSelected ? '3px' : '2px',
                backgroundColor: 'rgba(0, 0, 0, 0.3)',
                pointerEvents: 'auto',
              }}
              onClick={() => setSelectedSlot(index)}
              role="button"
              tabIndex={0}
              aria-label={`Hotbar slot ${index + 1}${hasItem ? `: ${blockDef.name} x${slot.count}` : ': empty'}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  setSelectedSlot(index);
                }
              }}
            >
              {hasItem && <BlockIcon type={slot.type} size={26} />}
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
    </div>
  );
}

/**
 * Container style for positioning the hotbar at bottom-center.
 * Uses pointer-events: none to allow clicks to pass through to the 3D scene.
 */
const containerStyle: React.CSSProperties = {
  position: 'fixed',
  bottom: '10px',
  left: '50%',
  transform: 'translateX(-50%)',
  pointerEvents: 'none',
  zIndex: 10,
};

/**
 * Hotbar grid layout style.
 * Semi-transparent dark background with rounded corners.
 */
const hotbarStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(9, 50px)',
  gap: '4px',
  padding: '8px',
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  borderRadius: '8px',
  pointerEvents: 'none',
};

/**
 * Individual slot style.
 * Fixed size with border and centered content.
 */
const slotStyle: React.CSSProperties = {
  width: '50px',
  height: '50px',
  borderStyle: 'solid',
  borderRadius: '4px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  position: 'relative',
  cursor: 'pointer',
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
 * Small number in the top-left corner showing the hotkey.
 */
const slotNumberStyle: React.CSSProperties = {
  position: 'absolute',
  top: '2px',
  left: '4px',
  fontSize: '10px',
  color: 'rgba(255, 255, 255, 0.6)',
};
