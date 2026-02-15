import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Game settings configuration interface.
 * Contains all user-adjustable game settings.
 */
export interface GameSettings {
  /** Render distance in chunks (1-8) */
  renderDistance: number;
  /** Mouse sensitivity multiplier (0.1-2.0) */
  mouseSensitivity: number;
  /** Whether game sound effects are enabled */
  soundEnabled: boolean;
}

/**
 * Settings store state interface.
 */
export interface SettingsStore {
  /** Current game settings */
  settings: GameSettings;
  /**
   * Update a specific setting value.
   * @param key - The setting key to update
   * @param value - The new value for the setting
   */
  updateSetting: <K extends keyof GameSettings>(
    key: K,
    value: GameSettings[K]
  ) => void;
  /**
   * Reset all settings to their default values.
   */
  resetSettings: () => void;
}

/** Default game settings values */
const DEFAULT_SETTINGS: GameSettings = {
  renderDistance: 4,
  mouseSensitivity: 0.5,
  soundEnabled: true,
};

/**
 * Zustand store for game settings with localStorage persistence.
 *
 * Settings are automatically saved to localStorage whenever they change
 * and restored when the application loads.
 *
 * @example
 * ```tsx
 * // Read settings
 * const renderDistance = useSettingsStore((state) => state.settings.renderDistance);
 *
 * // Update a setting
 * const updateSetting = useSettingsStore((state) => state.updateSetting);
 * updateSetting('renderDistance', 6);
 * ```
 */
export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      settings: { ...DEFAULT_SETTINGS },

      updateSetting: <K extends keyof GameSettings>(
        key: K,
        value: GameSettings[K]
      ): void => {
        set((state) => ({
          settings: {
            ...state.settings,
            [key]: value,
          },
        }));
      },

      resetSettings: (): void => {
        set({ settings: { ...DEFAULT_SETTINGS } });
      },
    }),
    {
      name: 'minecraft-settings',
    }
  )
);
