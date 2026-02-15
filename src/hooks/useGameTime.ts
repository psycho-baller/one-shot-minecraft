import { create } from 'zustand';
import { DAY_CYCLE_DURATION } from '../utils/constants';

/**
 * Game time state interface for managing the day/night cycle.
 *
 * The time system uses a continuous millisecond counter that represents
 * time elapsed since game start. The day/night cycle is derived from this
 * value by normalizing it against DAY_CYCLE_DURATION.
 *
 * Day/night breakdown:
 * - dayProgress 0.00-0.25: Night (pre-dawn to sunrise)
 * - dayProgress 0.25-0.75: Day (sunrise to sunset)
 * - dayProgress 0.75-1.00: Night (sunset to midnight)
 *
 * This allows Sky.tsx and other components to react to time changes
 * without managing their own time state.
 */
export interface GameTimeState {
  /** Time elapsed since game start in milliseconds */
  time: number;
  /** Normalized position in the day cycle (0-1) */
  dayProgress: number;
  /** Whether it is currently daytime (dayProgress 0.25-0.75) */
  isDay: boolean;
  /** Increment game time by the given delta in milliseconds */
  updateTime: (delta: number) => void;
}

/**
 * Calculates the normalized day progress from elapsed time.
 * @param time - Elapsed time in milliseconds
 * @returns Normalized progress through day cycle (0-1)
 */
function calculateDayProgress(time: number): number {
  return (time % DAY_CYCLE_DURATION) / DAY_CYCLE_DURATION;
}

/**
 * Determines if it is currently daytime based on day progress.
 * Daytime is considered to be when dayProgress is between 0.25 and 0.75.
 * @param dayProgress - Normalized progress through day cycle (0-1)
 * @returns True if it is daytime, false if nighttime
 */
function calculateIsDay(dayProgress: number): boolean {
  return dayProgress >= 0.25 && dayProgress <= 0.75;
}

/**
 * Zustand store for game time state.
 *
 * Manages the continuous game time counter and derived day/night cycle values.
 * Use this store to coordinate time-based effects across components like
 * sky rendering, mob spawning, and lighting changes.
 *
 * @example
 * ```tsx
 * // In a game loop or animation frame
 * useGameTimeStore.getState().updateTime(deltaMs);
 *
 * // In a component that needs time state
 * const { time, dayProgress, isDay } = useGameTimeStore();
 * ```
 */
export const useGameTimeStore = create<GameTimeState>((set) => ({
  time: 0,
  dayProgress: 0,
  isDay: false,

  updateTime: (delta: number): void => {
    set((state) => {
      const newTime = state.time + delta;
      const newDayProgress = calculateDayProgress(newTime);
      const newIsDay = calculateIsDay(newDayProgress);
      return {
        time: newTime,
        dayProgress: newDayProgress,
        isDay: newIsDay,
      };
    });
  },
}));

/**
 * Hook to access game time state.
 *
 * Returns the current time, day progress, and day/night status.
 * Components using this hook will re-render when time state changes.
 *
 * @returns Game time state including time, dayProgress, and isDay
 *
 * @example
 * ```tsx
 * function Sky() {
 *   const { dayProgress, isDay } = useGameTime();
 *   // Use dayProgress to position the sun/moon
 *   // Use isDay to determine lighting conditions
 * }
 * ```
 */
export function useGameTime(): GameTimeState {
  return useGameTimeStore();
}
