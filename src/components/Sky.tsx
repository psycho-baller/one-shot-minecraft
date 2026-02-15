import { useEffect, useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Sky as DreiSky } from '@react-three/drei';
import * as THREE from 'three';
import { DAY_CYCLE_DURATION } from '../utils/constants';

/**
 * Radius of the sun's circular path in world units.
 * Determines how far the sun appears from the scene center.
 */
const SUN_RADIUS: number = 100;

/**
 * Height threshold for determining day/night transitions.
 * When sun Y is above this value, it's considered fully day.
 */
const DAY_THRESHOLD: number = 0.3;

/**
 * Height threshold for determining sunset/sunrise.
 * When sun Y is between this and DAY_THRESHOLD, sky transitions colors.
 */
const HORIZON_THRESHOLD: number = 0;

/**
 * Sky colors for different times of day.
 * These are interpolated between based on sun height.
 */
const SKY_COLORS = {
  /** Bright blue sky at midday. */
  day: new THREE.Color(0x87ceeb),
  /** Orange sky during sunset and sunrise. */
  sunset: new THREE.Color(0xff6b35),
  /** Dark blue sky at night. */
  night: new THREE.Color(0x0a0a20),
} as const;

/**
 * Sky component that renders a dynamic day/night cycle.
 *
 * This component creates an animated sky that cycles through a full day-night
 * period every 5 minutes (configurable via DAY_CYCLE_DURATION). The sun moves
 * in a smooth arc across the sky, and the sky color transitions smoothly
 * between:
 * - **Day**: Bright blue sky with the sun visible high in the sky
 * - **Sunset/Sunrise**: Orange-tinted sky as the sun approaches the horizon
 * - **Night**: Dark blue/black sky with the sun below the horizon
 *
 * The cycle timing is as follows:
 * - Full cycle: 5 minutes (300,000ms)
 * - Day phase: 2.5 minutes (sun above horizon)
 * - Night phase: 2.5 minutes (sun below horizon)
 * - Transitions occur smoothly over ~30 seconds near the horizon
 *
 * @returns {React.ReactElement} The Sky component.
 *
 * @example
 * ```tsx
 * function App() {
 *   return (
 *     <Canvas>
 *       <Sky />
 *       <ambientLight intensity={0.6} />
 *       {/* ... rest of scene *\/}
 *     </Canvas>
 *   );
 * }
 * ```
 *
 * @remarks
 * - Uses Drei's Sky component for realistic atmospheric rendering
 * - Updates scene background color dynamically via useThree hook
 * - Uses useRef for time tracking to avoid unnecessary re-renders
 * - Sun position is calculated using trigonometric functions for smooth motion
 */
export function Sky(): React.ReactElement {
  const elapsedTimeRef = useRef<number>(0);
  const sunPositionRef = useRef<[number, number, number]>(calculateSunPosition(0));
  const { scene } = useThree();

  // Memoize the initial sky color
  const initialColor = useMemo(() => calculateSkyColor(-0.5), []);

  // Set initial background color once when mounted.
  useEffect(() => {
    scene.background = initialColor;
  }, [scene, initialColor]);

  useFrame((_, delta) => {
    // Update elapsed time in milliseconds
    elapsedTimeRef.current += delta * 1000;

    // Wrap time to cycle duration to prevent overflow
    const cycleTime = elapsedTimeRef.current % DAY_CYCLE_DURATION;

    // Calculate angle for sun position (0 to 2π over full cycle)
    // Offset by -π/2 so sun starts at horizon at cycle start (sunrise)
    const angle = (cycleTime / DAY_CYCLE_DURATION) * Math.PI * 2 - Math.PI / 2;

    // Calculate sun position
    const sunX = Math.cos(angle) * SUN_RADIUS;
    const sunY = Math.sin(angle) * SUN_RADIUS;
    sunPositionRef.current = [sunX, sunY, 0];

    // Normalize sun Y for color calculations (-1 to 1 range)
    const normalizedSunY = Math.sin(angle);

    // Calculate sky color based on sun height
    const skyColor = calculateSkyColor(normalizedSunY);

    // Update scene background color
    scene.background = skyColor;

  });

  return (
    <DreiSky
      sunPosition={sunPositionRef.current}
      turbidity={10}
      rayleigh={2}
      mieCoefficient={0.005}
      mieDirectionalG={0.8}
    />
  );
}

/**
 * Calculates the sun position for a given cycle time.
 *
 * @param cycleTime - The current time in the cycle in milliseconds.
 * @returns A tuple [x, y, z] representing the sun's position in world units.
 */
function calculateSunPosition(cycleTime: number): [number, number, number] {
  // Calculate angle for sun position (0 to 2π over full cycle)
  // Offset by -π/2 so sun starts at horizon at cycle start
  const angle = (cycleTime / DAY_CYCLE_DURATION) * Math.PI * 2 - Math.PI / 2;

  // Calculate sun position in an arc
  // X: horizontal position (east-west)
  // Y: vertical position (up-down, determines day/night)
  const sunX = Math.cos(angle) * SUN_RADIUS;
  const sunY = Math.sin(angle) * SUN_RADIUS;

  return [sunX, sunY, 0];
}

/**
 * Calculates the sky color based on the sun's normalized Y position.
 *
 * @param normalizedSunY - The sun's Y position normalized to -1 (lowest) to 1 (highest).
 * @returns A THREE.Color representing the current sky color.
 */
function calculateSkyColor(normalizedSunY: number): THREE.Color {
  // Night: sun well below horizon
  if (normalizedSunY < HORIZON_THRESHOLD - 0.1) {
    return SKY_COLORS.night.clone();
  }

  // Day: sun well above horizon
  if (normalizedSunY > DAY_THRESHOLD + 0.1) {
    return SKY_COLORS.day.clone();
  }

  // Transition zones: interpolate between colors
  const color = new THREE.Color();

  if (normalizedSunY < HORIZON_THRESHOLD) {
    // Night to sunset/sunrise transition
    const t = (normalizedSunY - (HORIZON_THRESHOLD - 0.1)) / 0.1;
    color.lerpColors(SKY_COLORS.night, SKY_COLORS.sunset, clamp(t, 0, 1));
  } else if (normalizedSunY < DAY_THRESHOLD) {
    // Sunset/sunrise to day transition
    const t = (normalizedSunY - HORIZON_THRESHOLD) / (DAY_THRESHOLD - HORIZON_THRESHOLD);
    color.lerpColors(SKY_COLORS.sunset, SKY_COLORS.day, clamp(t, 0, 1));
  } else {
    // Approaching full day
    const t = (normalizedSunY - DAY_THRESHOLD) / 0.1;
    color.lerpColors(SKY_COLORS.sunset, SKY_COLORS.day, clamp(t, 0, 1));
  }

  return color;
}

/**
 * Clamps a value between a minimum and maximum.
 *
 * @param value - The value to clamp.
 * @param min - The minimum allowed value.
 * @param max - The maximum allowed value.
 * @returns The clamped value.
 */
function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
