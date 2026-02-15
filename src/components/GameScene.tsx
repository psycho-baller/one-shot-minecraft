import { useEffect } from 'react';
import { Physics } from '@react-three/cannon';
import { FPSCounter } from './FPSCounter';
import { FirstPersonHand } from './FirstPersonHand';
import { Ground } from './Ground';
import { Player } from './Player';
import { Sky } from './Sky';
import { Terrain } from './Terrain';
import { Water } from './Water';
import { useBlockInteraction } from '../hooks/useBlockInteraction';
import { useInventoryStore } from '../hooks/useStore';
import { GRAVITY } from '../utils/constants';
import { emitHandAction } from '../utils/handEvents';

/**
 * Complete in-canvas game scene with world rendering and interactions.
 *
 * This component wires together:
 * - Dynamic sky and lighting
 * - Physics world and player body
 * - Terrain and water rendering
 * - Mouse block interactions (break/place)
 * - Development FPS overlay
 *
 * @returns The playable 3D scene.
 */
export function GameScene(): JSX.Element {
  const { breakBlock, placeBlock } = useBlockInteraction();
  const inventoryOpen = useInventoryStore((state) => state.inventoryOpen);

  useEffect(() => {
    /**
     * Handles in-game mouse interactions while pointer lock is active.
     */
    const handleMouseDown = (event: MouseEvent): void => {
      if (inventoryOpen || document.pointerLockElement === null) {
        return;
      }

      if (event.button === 0) {
        event.preventDefault();
        breakBlock();
        emitHandAction('break');
        return;
      }

      if (event.button === 2) {
        event.preventDefault();
        placeBlock();
        emitHandAction('place');
      }
    };

    /**
     * Prevents browser context menu during gameplay right-click.
     */
    const handleContextMenu = (event: MouseEvent): void => {
      if (document.pointerLockElement !== null) {
        event.preventDefault();
      }
    };

    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('contextmenu', handleContextMenu);

    return () => {
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('contextmenu', handleContextMenu);
    };
  }, [breakBlock, placeBlock, inventoryOpen]);

  return (
    <>
      <Sky />
      <ambientLight intensity={0.45} />
      <directionalLight position={[40, 60, 15]} intensity={0.85} castShadow />

      <Physics gravity={[0, GRAVITY, 0]}>
        <Ground />
        <Water />
        <Terrain />
        <Player />
      </Physics>

      <FirstPersonHand />
      <FPSCounter />
    </>
  );
}
