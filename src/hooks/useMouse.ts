import { useEffect, useRef, useState, useCallback } from 'react';

/**
 * Interface representing the current state of mouse input.
 *
 * The mouse state distinguishes between two types of button interactions:
 * - **Down states** (`leftDown`, `rightDown`): Persist while the button is held.
 *   Use these for continuous actions like mining blocks or charging attacks.
 * - **Clicked states** (`leftClicked`, `rightClicked`): Fire once per click and
 *   reset automatically. Use these for discrete actions like placing a single
 *   block or toggling UI.
 *
 * @remarks
 * The clicked states are "single-frame" semantics: they return true for one
 * update cycle after the mouse button is pressed, then automatically reset to
 * false. This prevents accidental multiple triggers when checking state in a
 * game loop.
 *
 * @example
 * ```tsx
 * function BlockInteraction() {
 *   const { leftDown, leftClicked, rightClicked } = useMouse();
 *
 *   // Break blocks continuously while holding left click
 *   useFrame(() => {
 *     if (leftDown) {
 *       mineBlock();
 *     }
 *   });
 *
 *   // Place a single block on right click
 *   if (rightClicked) {
 *     placeBlock();
 *   }
 * }
 * ```
 */
export interface MouseState {
  /** True while the left mouse button is held down. */
  leftDown: boolean;
  /** True while the right mouse button is held down. */
  rightDown: boolean;
  /** True for one frame when the left mouse button is pressed. */
  leftClicked: boolean;
  /** True for one frame when the right mouse button is pressed. */
  rightClicked: boolean;
}

/**
 * Internal state for tracking mouse button states.
 */
interface MouseInternalState {
  leftDown: boolean;
  rightDown: boolean;
  leftClicked: boolean;
  rightClicked: boolean;
}

/**
 * Hook for tracking mouse button states with distinction between held and clicked.
 *
 * This hook provides both continuous "down" states and discrete "clicked" states
 * for left and right mouse buttons. The hook only tracks input when the pointer
 * is locked (e.g., during gameplay), ignoring mouse events when the pointer is
 * unlocked (e.g., in menus or when the game is not focused).
 *
 * @remarks
 * **Click vs Hold Distinction:**
 *
 * - **Down (held)**: Use for actions that should repeat continuously while the
 *   button is held. Examples: mining blocks, moving an object, charging an attack.
 *   The value stays `true` from `mousedown` until `mouseup`.
 *
 * - **Clicked (single-frame)**: Use for actions that should happen exactly once
 *   per button press. Examples: placing a block, firing a weapon, toggling state.
 *   The value is `true` for one update cycle after `mousedown`, then resets to
 *   `false` automatically.
 *
 * **Pointer Lock Integration:**
 *
 * This hook checks `document.pointerLockElement` to determine if the pointer is
 * locked. All mouse events are ignored when the pointer is not locked. This
 * prevents accidental input when the game is paused or the user is in a menu.
 *
 * **Event Listener Cleanup:**
 *
 * Event listeners are properly registered and cleaned up on mount/unmount,
 * ensuring no memory leaks even with React strict mode's double-mount behavior.
 *
 * @returns {MouseState} Object containing the current mouse button states.
 *
 * @example
 * ```tsx
 * function PlayerActions() {
 *   const { leftDown, leftClicked, rightDown, rightClicked } = useMouse();
 *
 *   // Continuous mining while left button is held
 *   useFrame(() => {
 *     if (leftDown) {
 *       currentBlock.mineProgress += MINE_SPEED;
 *     }
 *   });
 *
 *   // Single block placement on right click
 *   useEffect(() => {
 *     if (rightClicked) {
 *       placeBlockAt(crosshairPosition);
 *     }
 *   }, [rightClicked]);
 * }
 * ```
 *
 * @example
 * ```tsx
 * // Combined with keyboard for player controls
 * function Player() {
 *   const { keys } = useKeyboard();
 *   const { leftClicked, rightClicked, leftDown } = useMouse();
 *
 *   useFrame(() => {
 *     // Movement with keyboard
 *     if (keys.KeyW) moveForward();
 *
 *     // Single-shot action with click
 *     if (leftClicked) fireWeapon();
 *
 *     // Continuous action with hold
 *     if (leftDown) chargeAttack();
 *   });
 * }
 * ```
 */
export function useMouse(): MouseState {
  // Use ref for immediate state updates without re-renders
  const stateRef = useRef<MouseInternalState>({
    leftDown: false,
    rightDown: false,
    leftClicked: false,
    rightClicked: false,
  });

  // Use state to trigger re-renders when state changes
  const [, forceUpdate] = useState<object>({});

  /**
   * Forces a re-render by updating a dummy state.
   * Called after state changes to ensure consumers receive updated values.
   */
  const triggerUpdate = useCallback((): void => {
    forceUpdate({});
  }, []);

  useEffect(() => {
    /**
     * Checks if the pointer is currently locked.
     * @returns True if pointer lock is active, false otherwise.
     */
    const isPointerLocked = (): boolean => {
      return document.pointerLockElement !== null;
    };

    /**
     * Handles mousedown events.
     * Sets both down and clicked states for the pressed button.
     * Only processes events when pointer is locked.
     */
    const handleMouseDown = (event: MouseEvent): void => {
      if (!isPointerLocked()) return;

      const button = event.button;

      // Button 0 = left, Button 2 = right
      if (button === 0) {
        stateRef.current.leftDown = true;
        stateRef.current.leftClicked = true;
      } else if (button === 2) {
        stateRef.current.rightDown = true;
        stateRef.current.rightClicked = true;
      }

      triggerUpdate();

      // Schedule clicked state to be cleared on next animation frame.
      // This provides "single-frame" semantics where clicked is true
      // for one update cycle after the button is pressed.
      requestAnimationFrame(() => {
        if (button === 0) {
          stateRef.current.leftClicked = false;
        } else if (button === 2) {
          stateRef.current.rightClicked = false;
        }
      });
    };

    /**
     * Handles mouseup events.
     * Clears the down state when buttons are released.
     * Only processes events when pointer is locked.
     */
    const handleMouseUp = (event: MouseEvent): void => {
      if (!isPointerLocked()) return;

      const button = event.button;

      if (button === 0) {
        stateRef.current.leftDown = false;
      } else if (button === 2) {
        stateRef.current.rightDown = false;
      }

      triggerUpdate();
    };

    /**
     * Handles contextmenu events (right-click menu).
     * Prevents the browser context menu from appearing when pointer is locked.
     */
    const handleContextMenu = (event: MouseEvent): void => {
      if (isPointerLocked()) {
        event.preventDefault();
      }
    };

    /**
     * Handles pointer lock change events.
     * Resets all mouse states when pointer lock is lost (e.g., user presses Escape).
     */
    const handlePointerLockChange = (): void => {
      if (!isPointerLocked()) {
        // Reset all states when pointer lock is lost
        stateRef.current = {
          leftDown: false,
          rightDown: false,
          leftClicked: false,
          rightClicked: false,
        };
        triggerUpdate();
      }
    };

    /**
     * Handles window blur events.
     * Clears all mouse states when the window loses focus.
     * Prevents stuck buttons when the user switches tabs or windows.
     */
    const handleBlur = (): void => {
      stateRef.current = {
        leftDown: false,
        rightDown: false,
        leftClicked: false,
        rightClicked: false,
      };
      triggerUpdate();
    };

    // Add event listeners
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('pointerlockchange', handlePointerLockChange);
    window.addEventListener('blur', handleBlur);

    // Cleanup function removes all listeners on unmount
    return () => {
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('pointerlockchange', handlePointerLockChange);
      window.removeEventListener('blur', handleBlur);
    };
  }, [triggerUpdate]);

  // Return the current state from the ref
  return {
    leftDown: stateRef.current.leftDown,
    rightDown: stateRef.current.rightDown,
    leftClicked: stateRef.current.leftClicked,
    rightClicked: stateRef.current.rightClicked,
  };
}
