import { useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { HUD } from './components/HUD';
import { Hotbar } from './components/Hotbar';
import { Inventory } from './components/Inventory';
import { GameScene } from './components/GameScene';
import { useGameStore, useInventoryStore } from './hooks/useStore';

/**
 * Main application component.
 * Sets up the R3F Canvas, physics world, scene, and UI overlays.
 *
 * **Layer Structure (z-index):**
 * - Canvas (game): z-index 0 - the 3D scene
 * - HUD: z-index 10 - crosshair overlay (pointer-events: none)
 * - Hotbar: z-index 10 - quick-access inventory slots (pointer-events: auto on slots)
 * - Inventory: z-index 100 - modal inventory overlay when open
 *
 * All UI elements use `position: fixed` to overlay the 3D scene.
 *
 * **Controls:**
 * - E key: Toggle inventory open/close
 * - Keys 1-9: Select hotbar slot
 *
 * @returns {JSX.Element} The main application layout.
 */
export function App(): JSX.Element {
  const initializeWorld = useGameStore((state) => state.initializeWorld);
  const initializeInventory = useInventoryStore((state) => state.initializeInventory);
  const toggleInventory = useInventoryStore((state) => state.toggleInventory);
  const inventoryOpen = useInventoryStore((state) => state.inventoryOpen);
  const hasInitialized = useRef<boolean>(false);

  /**
   * Initializes world and inventory state exactly once on app startup.
   */
  useEffect(() => {
    if (hasInitialized.current) {
      return;
    }

    hasInitialized.current = true;
    initializeWorld();
    initializeInventory();
  }, [initializeWorld, initializeInventory]);

  /**
   * Sets up keyboard listener for inventory toggle (E key).
   * The Inventory component handles closing with E/Escape when open.
   */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'e' || event.key === 'E') {
        // Prevent triggering when typing in input fields
        if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
          return;
        }

        // Opening inventory should release pointer lock so UI can be used.
        if (!inventoryOpen) {
          document.exitPointerLock();
        }

        toggleInventory();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [toggleInventory, inventoryOpen]);

  return (
    <>
      {/* 3D Canvas - z-index 0 (default) */}
      <Canvas
        camera={{ position: [0, 5, 10] }}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          zIndex: 0,
          background: '#87ceeb',
        }}
      >
        <GameScene />
      </Canvas>

      {/* HUD Overlay - z-index 10, pointer-events: none */}
      <HUD />

      {/* Hotbar - z-index 10, positioned at bottom center */}
      <Hotbar />

      {/* Inventory Modal - z-index 100 (top), only renders when open */}
      <Inventory />
    </>
  );
}
