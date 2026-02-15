/**
 * Heads-up display overlay for game UI elements.
 *
 * Renders as a fixed overlay covering the full viewport with pointer-events
 * disabled, allowing mouse interactions to pass through to the 3D scene beneath.
 * Currently displays a centered crosshair; additional UI elements (hotbar, inventory)
 * will be added in future iterations.
 *
 * @returns A React element containing the HUD overlay.
 */
export function HUD(): React.ReactElement {
  return (
    <div style={overlayStyle}>
      <div style={crosshairContainerStyle}>
        {/* Horizontal line */}
        <div style={crosshairLineStyle}></div>
        {/* Vertical line */}
        <div style={{ ...crosshairLineStyle, ...verticalLineStyle }}></div>
      </div>
    </div>
  );
}

/**
 * Style for the fixed overlay container.
 * Covers the entire viewport and allows click-through to 3D scene.
 */
const overlayStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100vw',
  height: '100vh',
  pointerEvents: 'none',
  zIndex: 10,
};

/**
 * Style for the crosshair container, centered on screen.
 */
const crosshairContainerStyle: React.CSSProperties = {
  position: 'absolute',
  top: '50vh',
  left: '50vw',
  transform: 'translate(-50%, -50%)',
  width: '20px',
  height: '20px',
};

/**
 * Base style for crosshair lines (horizontal).
 * Uses box-shadow to create a black outline for visibility on all backgrounds.
 */
const crosshairLineStyle: React.CSSProperties = {
  position: 'absolute',
  backgroundColor: 'white',
  boxShadow: '0 0 1px 1px black',
  width: '100%',
  height: '2px',
  top: '50%',
  left: 0,
  transform: 'translateY(-50%)',
};

/**
 * Additional styles to rotate the line to vertical orientation.
 */
const verticalLineStyle: React.CSSProperties = {
  width: '2px',
  height: '100%',
  top: 0,
  left: '50%',
  transform: 'translateX(-50%)',
};
