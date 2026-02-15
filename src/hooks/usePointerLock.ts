import { useCallback, useEffect, useState } from 'react';

/**
 * Interface representing the current pointer lock state and controls.
 */
export interface PointerLockState {
  /**
   * Whether the pointer is currently locked.
   * `true` when the browser has captured the mouse cursor for FPS-style control,
   * `false` when the cursor is free to move outside the game canvas.
   */
  isLocked: boolean;

  /**
   * Requests pointer lock on the document body.
   * This will capture the mouse cursor and hide it, enabling FPS-style mouse control.
   * The browser may prompt the user for permission on first use.
   */
  requestLock: () => void;

  /**
   * Exits pointer lock mode.
   * Releases the mouse cursor, making it visible and free to move outside the game.
   * This is typically called when opening menus or the inventory.
   */
  exitLock: () => void;
}

/**
 * Hook for managing pointer lock state in the browser.
 *
 * Monitors the document's pointer lock state and provides methods to request
 * or exit pointer lock. This is essential for FPS-style games where the mouse
 * cursor needs to be captured for camera control.
 *
 * The hook sets up a `pointerlockchange` event listener on the document and
 * tracks whether the pointer is currently locked. It properly cleans up the
 * event listener on unmount to prevent memory leaks.
 *
 * @returns {PointerLockState} Object containing `isLocked` state and `requestLock`/`exitLock` methods.
 *
 * @remarks
 * - Pointer lock requires a user gesture (click, key press) to activate
 * - The browser may show a notification when pointer lock is engaged
 * - Pressing Escape will automatically exit pointer lock (browser behavior)
 * - Use this hook to coordinate between game controls and UI overlays
 *
 * @example
 * ```tsx
 * function Player() {
 *   const { isLocked, requestLock } = usePointerLock();
 *
 *   // Only process movement when pointer is locked
 *   useFrame(() => {
 *     if (!isLocked) return;
 *     // Process mouse look and movement...
 *   });
 *
 *   return (
 *     <mesh onClick={requestLock}>
 *       {/* Click to start playing *\/}
 *     </mesh>
 *   );
 * }
 * ```
 *
 * @example
 * ```tsx
 * function Inventory() {
 *   const { isLocked, exitLock } = usePointerLock();
 *   const [isOpen, setIsOpen] = useState(false);
 *
 *   // Open inventory by releasing pointer lock
 *   const openInventory = useCallback(() => {
 *     exitLock();
 *     setIsOpen(true);
 *   }, [exitLock]);
 *
 *   // Close inventory by re-requesting pointer lock
 *   const closeInventory = useCallback(() => {
 *     requestLock();
 *     setIsOpen(false);
 *   }, [requestLock]);
 *
 *   if (!isOpen) return null;
 *
 *   return <InventoryOverlay onClose={closeInventory} />;
 * }
 * ```
 *
 * @example
 * ```tsx
 * function Game() {
 *   const { isLocked } = usePointerLock();
 *
 *   return (
 *     <>
 *       <Canvas>
 *         <Player />
 *       </Canvas>
 *       {/* Show crosshair only when pointer is locked *\/}
 *       {isLocked && <Crosshair />}
 *       {/* Show click prompt when pointer is not locked *\/}
 *       {!isLocked && <ClickToPlay />}
 *     </>
 *   );
 * }
 * ```
 */
export function usePointerLock(): PointerLockState {
  const [isLocked, setIsLocked] = useState<boolean>(() => {
    // Initialize with current pointer lock state
    // (in case the hook is mounted while pointer is already locked)
    return document.pointerLockElement !== null;
  });

  useEffect(() => {
    /**
     * Handles pointerlockchange events by updating the locked state.
     * This fires when:
     * - User clicks and pointer lock is successfully acquired
     * - User presses Escape to exit pointer lock
     * - exitPointerLock() is called programmatically
     * - User switches tabs/windows (browser may auto-exit)
     */
    const handlePointerLockChange = (): void => {
      setIsLocked(document.pointerLockElement !== null);
    };

    // Listen for pointer lock changes on the document
    document.addEventListener('pointerlockchange', handlePointerLockChange);

    // Cleanup: remove event listener on unmount
    return () => {
      document.removeEventListener('pointerlockchange', handlePointerLockChange);
    };
  }, []);

  /**
   * Requests pointer lock on the document body.
   * Uses useCallback to maintain a stable reference across renders.
   */
  const requestLock = useCallback((): void => {
    document.body.requestPointerLock();
  }, []);

  /**
   * Exits pointer lock mode.
   * Uses useCallback to maintain a stable reference across renders.
   */
  const exitLock = useCallback((): void => {
    document.exitPointerLock();
  }, []);

  return {
    isLocked,
    requestLock,
    exitLock,
  };
}
