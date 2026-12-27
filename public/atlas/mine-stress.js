export const colors = ["#f4c27c", "#8dd7d2", "#b2afd7"];

// Orthographic projection. Bearings are clockwise from north, with plunge positive down.
export function stressDiagram(level, rotation) {
  const rad = Math.PI / 180;
  const yaw = rotation * rad;
  const pitch = 23 * rad;
  function project(bearing, plunge, magnitude) {
    const horizontal = magnitude * Math.cos(plunge * rad);
    const east = horizontal * Math.sin(bearing * rad);
    const north = horizontal * Math.cos(bearing * rad);
    const down = magnitude * Math.sin(plunge * rad);
    return {
      x: (east * Math.cos(yaw) - north * Math.sin(yaw)) * 0.65,
      y: (down * Math.cos(pitch) - (east * Math.sin(yaw) + north * Math.cos(yaw)) * Math.sin(pitch)) * 0.65,
    };
  }
  const axes = level.axes.map((axis, i) => {
    const d = project(axis.bearing, axis.plunge, axis.magnitude);
    return `<g stroke="${colors[i]}" stroke-width="2.4">
      <path d="M${145 - d.x},${68 - d.y}L${145 + d.x},${68 + d.y}"/>
      <circle cx="${145 + d.x}" cy="${68 + d.y}" r="3" fill="${colors[i]}"/></g>`;
  }).join("");
  const north = project(0, 0, 68);
  // Allow for the end marker and stroke through a full turn at both survey levels.
  return `<svg class="mi-diagram" viewBox="0 -15 295 166" aria-hidden="true">
    <g fill="none" stroke="#34433c" stroke-dasharray="3 4">
      <ellipse cx="145" cy="68" rx="88" ry="33"/><ellipse cx="145" cy="68" rx="53" ry="20"/>
      <path d="M145 4V131"/></g>
    <path d="M145 68l${north.x} ${north.y}" stroke="#67766c" stroke-dasharray="2 3"/>
    <text x="${145 + north.x}" y="${64 + north.y}" text-anchor="middle">N</text>
    ${axes}<circle cx="145" cy="68" r="3.5" fill="#ecf1e4"/></svg>`;
}
