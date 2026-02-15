/**
 * Block lighting utilities for Minecraft clone.
 *
 * Provides simple ambient occlusion effect by adjusting brightness
 * based on block face orientation. Top faces receive more light,
 * bottom faces receive less, creating natural depth perception.
 */

/**
 * Valid block face identifiers for lighting calculations.
 * Faces are named according to standard Minecraft world orientation.
 */
export type BlockFace = 'top' | 'bottom' | 'north' | 'south' | 'east' | 'west';

/**
 * Brightness values for each block face.
 * Top faces are brightest (full sun exposure), sides receive ambient light,
 * and bottom faces are darkest (no direct light).
 */
const FACE_BRIGHTNESS: Record<BlockFace, number> = {
  /** Top face - exposed to sky, brightest */
  top: 1.0,
  /** Bottom face - no light, darkest */
  bottom: 0.5,
  /** North face - receives ambient light */
  north: 0.8,
  /** South face - receives ambient light */
  south: 0.8,
  /** East face - receives ambient light */
  east: 0.8,
  /** West face - receives ambient light */
  west: 0.8,
};

/**
 * Returns the brightness multiplier for a given block face.
 *
 * This provides a simple ambient occlusion effect where:
 * - Top faces are brightest (1.0) as they face the sky
 * - Side faces are slightly dimmer (0.8) receiving only ambient light
 * - Bottom faces are darkest (0.5) with no direct light exposure
 *
 * @param face - The block face identifier ('top', 'bottom', 'north', 'south', 'east', 'west').
 * @returns The brightness multiplier (0.5 to 1.0).
 *
 * @example
 * ```tsx
 * const topBrightness = getBlockFaceBrightness('top');    // 1.0
 * const sideBrightness = getBlockFaceBrightness('north'); // 0.8
 * const bottomBrightness = getBlockFaceBrightness('bottom'); // 0.5
 * ```
 */
export function getBlockFaceBrightness(face: BlockFace): number {
  return FACE_BRIGHTNESS[face];
}

/**
 * Applies lighting to a color by adjusting its brightness.
 *
 * Takes a hex color string and a brightness multiplier, returns a new
 * hex color with RGB channels adjusted by the brightness factor.
 * The brightness is applied multiplicatively, so 1.0 leaves the color
 * unchanged and lower values darken it.
 *
 * @param color - The hex color string (e.g., '#FF0000' or '#F00').
 *                 Must be a valid 3 or 6 character hex color with leading '#'.
 * @param brightness - The brightness multiplier (typically 0.5 to 1.0).
 *                     Values above 1.0 are allowed but may cause color clipping.
 * @returns The adjusted hex color string in 6-character format (e.g., '#FF0000').
 *
 * @example
 * ```tsx
 * const dimmed = applyLighting('#FF0000', 0.5);  // '#800000' - darker red
 * const unchanged = applyLighting('#4CAF50', 1.0); // '#4CAF50' - same color
 * const darkened = applyLighting('#808080', 0.8);  // '#666666' - dimmed gray
 * ```
 *
 * @throws {Error} If the color string is not a valid hex color.
 */
export function applyLighting(color: string, brightness: number): string {
  const hex = color.replace('#', '');

  // Parse 3-character shorthand (e.g., "F00" -> "FF0000")
  let r: number;
  let g: number;
  let b: number;

  if (hex.length === 3) {
    // Expand shorthand (e.g., "F00" -> "FF0000")
    r = parseInt(hex.charAt(0) + hex.charAt(0), 16);
    g = parseInt(hex.charAt(1) + hex.charAt(1), 16);
    b = parseInt(hex.charAt(2) + hex.charAt(2), 16);
  } else if (hex.length === 6) {
    r = parseInt(hex.slice(0, 2), 16);
    g = parseInt(hex.slice(2, 4), 16);
    b = parseInt(hex.slice(4, 6), 16);
  } else {
    throw new Error(`Invalid hex color: ${color}`);
  }

  // Apply brightness and clamp to valid range
  const adjustedR = Math.min(255, Math.max(0, Math.round(r * brightness)));
  const adjustedG = Math.min(255, Math.max(0, Math.round(g * brightness)));
  const adjustedB = Math.min(255, Math.max(0, Math.round(b * brightness)));

  // Convert back to hex with padding
  const toHex = (value: number): string => value.toString(16).padStart(2, '0');

  return `#${toHex(adjustedR)}${toHex(adjustedG)}${toHex(adjustedB)}`;
}
