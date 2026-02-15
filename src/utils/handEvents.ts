/**
 * @fileoverview Shared hand animation event contracts.
 *
 * This module defines a typed browser event used to trigger first-person
 * hand animations for gameplay actions like block breaking and placing.
 */

/**
 * Supported gameplay actions that should animate the first-person hand.
 */
export type HandActionType = 'break' | 'place';

/**
 * Event payload for hand action dispatches.
 */
export interface HandActionDetail {
  /** The gameplay action that triggered the hand animation. */
  type: HandActionType;
}

/**
 * Global browser event name used for hand action animation triggers.
 */
export const HAND_ACTION_EVENT = 'minecraft-hand-action';

/**
 * Emits a hand action event for first-person animation consumers.
 *
 * @param type - The gameplay action that should animate the hand.
 */
export function emitHandAction(type: HandActionType): void {
  window.dispatchEvent(
    new CustomEvent<HandActionDetail>(HAND_ACTION_EVENT, {
      detail: { type },
    })
  );
}
