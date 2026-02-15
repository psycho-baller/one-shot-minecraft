# Acceptance Test Verification

This document describes how to verify each acceptance test from SPEC.md passes. All tests are manual verification steps to be performed after building and running the game.

## Prerequisites

Before running acceptance tests:

1. Install dependencies: `npm install`
2. Build the project: `npm run build`
3. Start the dev server: `npm start`
4. Open Chrome and navigate to `http://localhost:5173` (or the URL shown in terminal)

---

## Test 1: Build Completes Successfully

**Acceptance Criteria:** `npm install && npm run build` completes with exit code 0 and no TypeScript errors.

### Verification Steps

1. Open a terminal in the project root directory.
2. Run `npm install` and wait for all dependencies to install.
3. Run `npm run build`.
4. **Expected Result:**
   - The command exits with code 0 (success).
   - No TypeScript compilation errors appear in the output.
   - A `dist/` folder is created containing production build artifacts.

### Pass/Fail Criteria

- **Pass:** Build completes with exit code 0, no errors in output.
- **Fail:** Build fails with TypeScript errors or non-zero exit code.

---

## Test 2: 3D Voxel World Renders

**Acceptance Criteria:** `npm start` serves the game on localhost; opening it in Chrome shows a 3D voxel world.

### Verification Steps

1. Run `npm start` in the project root.
2. Open Chrome and navigate to the displayed localhost URL (typically `http://localhost:5173`).
3. Click anywhere on the page to lock the pointer (required for gameplay).
4. **Expected Result:**
   - A 3D voxel world is visible with terrain made of blocks.
   - The scene renders without crashing or showing a blank screen.
   - Blocks are visible in a grid-like pattern forming terrain.

### Pass/Fail Criteria

- **Pass:** 3D world with blocks renders in the browser viewport.
- **Fail:** Blank screen, error message, or no visible 3D content.

---

## Test 3: WASD Movement Works

**Acceptance Criteria:** WASD keys move the player through the world.

### Verification Steps

1. Start the game and click to lock the pointer.
2. Press and hold **W** key.
   - **Expected:** Player moves forward through the world.
3. Press and hold **S** key.
   - **Expected:** Player moves backward.
4. Press and hold **A** key.
   - **Expected:** Player strafes left.
5. Press and hold **D** key.
   - **Expected:** Player strafes right.
6. Try combinations (W+A, W+D, S+A, S+D).
   - **Expected:** Diagonal movement works correctly.

### Pass/Fail Criteria

- **Pass:** All four directional keys move the player in the correct direction.
- **Fail:** Player does not move, moves in wrong direction, or movement is stuck.

---

## Test 4: Mouse Controls Camera

**Acceptance Criteria:** Mouse controls camera look direction.

### Verification Steps

1. Start the game and click to lock the pointer.
2. Move the mouse left.
   - **Expected:** Camera rotates left, viewing direction changes.
3. Move the mouse right.
   - **Expected:** Camera rotates right.
4. Move the mouse up.
   - **Expected:** Camera looks upward (pitch increases).
5. Move the mouse down.
   - **Expected:** Camera looks downward (pitch decreases).
6. Perform combined mouse movements in circular motions.
   - **Expected:** Camera follows mouse movement smoothly in all directions.

### Pass/Fail Criteria

- **Pass:** Mouse movement controls camera look direction in all axes smoothly.
- **Fail:** Camera doesn't respond to mouse, or movement is jittery/broken.

---

## Test 5: Left-Click Breaks Blocks

**Acceptance Criteria:** Left-clicking a block removes it from the world (updates state/mesh).

### Verification Steps

1. Start the game and click to lock the pointer.
2. Position the crosshair over a visible block in the terrain.
3. Left-click (single click) on the block.
   - **Expected:** The targeted block disappears from the world.
4. Move to another block and left-click again.
   - **Expected:** Second block also disappears.
5. Verify the hole in the terrain remains visible.
   - **Expected:** The missing blocks create visible gaps in the terrain.

### Pass/Fail Criteria

- **Pass:** Left-click removes the targeted block and the change is visible.
- **Fail:** Blocks don't break, or breaking doesn't update visually.

---

## Test 6: Right-Click Places Blocks

**Acceptance Criteria:** Right-clicking places the currently selected block from inventory.

### Verification Steps

1. Start the game and click to lock the pointer.
2. First, break a block (left-click) to create a reference point.
3. Position the crosshair on the face of an adjacent block where you want to place a new block.
4. Right-click.
   - **Expected:** A new block appears adjacent to the targeted face.
5. Place multiple blocks to create a small structure.
   - **Expected:** Each right-click places a new block in the correct position.
6. Verify placed blocks persist and don't disappear.
   - **Expected:** Placed blocks remain visible in the world.

### Pass/Fail Criteria

- **Pass:** Right-click places blocks at the expected position.
- **Fail:** Blocks don't place, place in wrong location, or disappear immediately.

---

## Test 7: E Opens/Closes Inventory

**Acceptance Criteria:** Pressing E opens/closes an inventory panel (React UI overlay).

### Verification Steps

1. Start the game and click to lock the pointer.
2. Press the **E** key.
   - **Expected:** An inventory panel UI appears as an overlay on screen.
   - **Expected:** Pointer is unlocked (mouse cursor becomes visible).
   - **Expected:** Player movement is disabled while inventory is open.
3. Press **E** again.
   - **Expected:** Inventory panel closes/disappears.
   - **Expected:** Clicking re-locks the pointer and gameplay resumes.
4. Open inventory again and verify it displays block slots.
   - **Expected:** Inventory shows available blocks/items in slots.
5. Close inventory and verify gameplay resumes normally.

### Pass/Fail Criteria

- **Pass:** E key toggles inventory panel visibility and pauses/resumes gameplay correctly.
- **Fail:** Inventory doesn't open, doesn't close, or game state is corrupted after toggle.

---

## Test 8: Day/Night Cycle Visible

**Acceptance Criteria:** The sky color transitions from blue (day) to dark blue/black (night) over a 5-minute cycle.

### Verification Steps

1. Start the game and click to lock the pointer.
2. Observe the sky color immediately upon loading.
   - **Expected:** Sky starts at some point in the cycle (likely daytime/blue).
3. Wait and observe the sky for 30-60 seconds.
   - **Expected:** Sky color gradually shifts (lighting changes perceptibly).
4. Continue observing for several minutes.
   - **Expected:** Sky transitions through the full day/night cycle.
   - **Expected:** At night, sky appears dark blue or black.
   - **Expected:** The cycle repeats continuously.
5. Note: Full cycle is approximately 5 minutes by design.

### Pass/Fail Criteria

- **Pass:** Sky color transitions smoothly through day and night phases.
- **Fail:** Sky is static, doesn't change color, or changes abruptly without transition.

---

## Test 9: Terrain Different Each Reload

**Acceptance Criteria:** Terrain is different each page reload (seeded random generation).

### Verification Steps

1. Start the game and click to lock the pointer.
2. Observe the terrain layout: note distinctive features (hills, valleys, block positions).
3. Take a screenshot or mentally note 2-3 unique terrain features.
4. Reload the page (F5 or Ctrl+R).
5. Observe the new terrain layout.
   - **Expected:** Terrain is different from the previous load.
   - **Expected:** Hills, valleys, and block positions have changed.
6. Reload 2-3 more times.
   - **Expected:** Each reload produces a different terrain configuration.
   - **Expected:** No two loads produce identical terrain (statistical uniqueness).

### Pass/Fail Criteria

- **Pass:** Each page reload generates visibly different terrain.
- **Fail:** Terrain is identical across reloads (seed not randomized).

---

## Test 10: 30+ FPS Performance

**Acceptance Criteria:** FPS counter shows 30+ FPS on a standard laptop.

### Verification Steps

1. Start the game and click to lock the pointer.
2. Look for an FPS counter display on screen (typically top-right or top-left corner).
   - **Expected:** FPS counter is visible showing current frame rate.
3. Observe the FPS value while standing still.
   - **Expected:** FPS is at or above 30.
4. Move around the world (WASD movement) while observing FPS.
   - **Expected:** FPS remains at or above 30 during movement.
5. Break and place several blocks while observing FPS.
   - **Expected:** FPS remains at or above 30 during interactions.
6. Look at areas with many blocks visible.
   - **Expected:** FPS may dip but should stay above 30.

### Pass/Fail Criteria

- **Pass:** FPS consistently shows 30 or higher during normal gameplay.
- **Fail:** FPS drops below 30 regularly or averages below 30.

---

## Manual Test Procedure Summary

For a complete acceptance test run, follow this sequence:

1. **Build Test:** `npm install && npm run build` → verify exit code 0
2. **Start Game:** `npm start` → open in Chrome
3. **Visual Test:** Verify 3D world renders
4. **Movement Test:** Test W, A, S, D keys individually and in combination
5. **Camera Test:** Move mouse in all directions to verify camera control
6. **Block Breaking:** Left-click multiple blocks to verify removal
7. **Block Placing:** Right-click to place blocks in the world
8. **Inventory Test:** Press E to open/close inventory twice
9. **Day/Night Test:** Observe sky for 1-2 minutes for color changes
10. **Terrain Test:** Reload page 3 times, verify different terrain each time
11. **Performance Test:** Observe FPS counter, verify 30+ FPS

---

## Test Results Template

| Test # | Test Name | Pass/Fail | Notes |
|--------|-----------|-----------|-------|
| 1 | Build Completes Successfully | | |
| 2 | 3D Voxel World Renders | | |
| 3 | WASD Movement Works | | |
| 4 | Mouse Controls Camera | | |
| 5 | Left-Click Breaks Blocks | | |
| 6 | Right-Click Places Blocks | | |
| 7 | E Opens/Closes Inventory | | |
| 8 | Day/Night Cycle Visible | | |
| 9 | Terrain Different Each Reload | | |
| 10 | 30+ FPS Performance | | |

**Overall Result:** _______ (Pass if all tests pass)
