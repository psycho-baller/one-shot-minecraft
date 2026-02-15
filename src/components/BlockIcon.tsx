import { getBlockDefinition } from '../utils/blocks';

/**
 * Props for rendering a compact voxel-style block icon.
 */
export interface BlockIconProps {
  /** Block type identifier from inventory/world state. */
  type: string;
  /** Pixel size of the icon square. */
  size?: number;
}

/**
 * Renders a small pseudo-3D block icon for UI slots.
 *
 * The icon uses top/front/side faces with shading so hotbar and inventory
 * look like blocks instead of flat color tiles.
 *
 * @param props - Block icon rendering options.
 * @returns A block icon element, or null for empty slot types.
 */
export function BlockIcon(props: BlockIconProps): React.ReactElement | null {
  const { type, size = 26 } = props;
  if (!type) {
    return null;
  }

  const definition = getBlockDefinition(type);
  if (!definition.type) {
    return null;
  }

  const depth = Math.max(3, Math.round(size * 0.22));
  const frontSize = size - depth;

  return (
    <div
      style={{
        ...wrapperStyle,
        width: `${size}px`,
        height: `${size}px`,
      }}
      aria-hidden="true"
    >
      <div
        style={{
          ...frontFaceStyle,
          left: '0px',
          top: `${depth}px`,
          width: `${frontSize}px`,
          height: `${frontSize}px`,
          backgroundColor: definition.color,
          borderColor: darkenColor(definition.color, 0.35),
        }}
      />
      <div
        style={{
          ...topFaceStyle,
          left: `${depth}px`,
          top: '0px',
          width: `${frontSize}px`,
          height: `${depth}px`,
          backgroundColor: lightenColor(definition.color, 0.2),
        }}
      />
      <div
        style={{
          ...sideFaceStyle,
          left: `${frontSize}px`,
          top: `${depth}px`,
          width: `${depth}px`,
          height: `${frontSize}px`,
          backgroundColor: darkenColor(definition.color, 0.2),
        }}
      />
    </div>
  );
}

/**
 * Base wrapper style for the icon.
 */
const wrapperStyle: React.CSSProperties = {
  position: 'relative',
  display: 'block',
};

/**
 * Base style for front face.
 */
const frontFaceStyle: React.CSSProperties = {
  position: 'absolute',
  borderStyle: 'solid',
  borderWidth: '1px',
  boxSizing: 'border-box',
};

/**
 * Base style for top face.
 */
const topFaceStyle: React.CSSProperties = {
  position: 'absolute',
  transform: 'skewX(-45deg)',
  transformOrigin: 'left bottom',
};

/**
 * Base style for right side face.
 */
const sideFaceStyle: React.CSSProperties = {
  position: 'absolute',
  transform: 'skewY(-45deg)',
  transformOrigin: 'left top',
};

/**
 * Returns a darker hex color by mixing toward black.
 *
 * @param hexColor - Source color in `#RRGGBB` format.
 * @param amount - Mix amount from 0 to 1.
 * @returns Darkened color in `#RRGGBB` format.
 */
function darkenColor(hexColor: string, amount: number): string {
  const [red, green, blue] = parseHexColor(hexColor);
  const factor = 1 - clamp01(amount);
  return toHexColor(
    Math.round(red * factor),
    Math.round(green * factor),
    Math.round(blue * factor)
  );
}

/**
 * Returns a lighter hex color by mixing toward white.
 *
 * @param hexColor - Source color in `#RRGGBB` format.
 * @param amount - Mix amount from 0 to 1.
 * @returns Lightened color in `#RRGGBB` format.
 */
function lightenColor(hexColor: string, amount: number): string {
  const [red, green, blue] = parseHexColor(hexColor);
  const t = clamp01(amount);
  return toHexColor(
    Math.round(red + (255 - red) * t),
    Math.round(green + (255 - green) * t),
    Math.round(blue + (255 - blue) * t)
  );
}

/**
 * Parses a hex color string to RGB components.
 *
 * @param hexColor - Color in `#RRGGBB` format.
 * @returns Tuple of [r, g, b] in range 0-255.
 */
function parseHexColor(hexColor: string): [number, number, number] {
  if (!/^#[0-9A-Fa-f]{6}$/.test(hexColor)) {
    return [160, 160, 160];
  }

  const value = parseInt(hexColor.slice(1), 16);
  const red = (value >> 16) & 255;
  const green = (value >> 8) & 255;
  const blue = value & 255;
  return [red, green, blue];
}

/**
 * Converts RGB values to a `#RRGGBB` color string.
 *
 * @param red - Red channel 0-255.
 * @param green - Green channel 0-255.
 * @param blue - Blue channel 0-255.
 * @returns Hex color string.
 */
function toHexColor(red: number, green: number, blue: number): string {
  const r = clampByte(red).toString(16).padStart(2, '0');
  const g = clampByte(green).toString(16).padStart(2, '0');
  const b = clampByte(blue).toString(16).padStart(2, '0');
  return `#${r}${g}${b}`;
}

/**
 * Clamps a numeric value to byte range 0-255.
 *
 * @param value - Numeric color channel value.
 * @returns Clamped channel value.
 */
function clampByte(value: number): number {
  return Math.max(0, Math.min(255, value));
}

/**
 * Clamps a numeric value to normalized range 0-1.
 *
 * @param value - Numeric ratio value.
 * @returns Clamped ratio.
 */
function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}
