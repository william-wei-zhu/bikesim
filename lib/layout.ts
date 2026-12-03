// Layout numbers shared by the CSS and the map camera.

/** Width in px of the side panel on desktop. Mirrors --side in app/globals.css: clamp(420px, 38vw, 620px).
 *  The map spans the whole screen under the panel, so the camera pads its left by the panel's width
 *  (plus its 16 px margin) to centre things in the part of the map that shows. */
export function sideWidth() {
  return Math.min(620, Math.max(420, window.innerWidth * 0.38));
}
