// The joystick's 8-way restrictor gate, as arithmetic: a drag from where the thumb landed becomes up to two of the
// four directions. No DOM here, so the feel can be tuned and tested on its own.

const WIDEST = 20; // px: a thumb as wide as they come still pushes within this
const SECTORS = [['up'], ['up', 'right'], ['right'], ['down', 'right'], ['down'], ['down', 'left'], ['left'], ['up', 'left']];

/** Engage past 16px, let go under 9px, hold a sector 8 degrees past its edge, and let the centre follow the thumb
 *  when it strays more than 46px, so turning back acts at once. `straight` is how many of each 90 degrees the four
 *  straight ways take; the diagonals between them have the rest. */
export const TUNING = { engage: 16, release: 9, hyst: 8, maxR: 46, straight: 45 };

/** A gate for one drag starting at x, y. move(x, y) returns the directions held, as a list. `radius` is the touch's
 *  own: a wide thumb rolls as it lands, and half its radius is not yet a push. */
export function gate(x, y, tuning = {}, radius = 0) {
  // Only real numbers tune: a key left undefined keeps its default (it would otherwise never let go).
  const t = { ...TUNING };
  for (const k in TUNING) if (Number.isFinite(tuning[k])) t[k] = tuning[k];
  t.engage = Math.max(t.engage, Math.min(radius / 2, WIDEST));
  // Letting go at or past where it engages would flicker on and off between the two.
  t.release = Math.min(t.release, t.engage - 1);
  const pivot = { x, y };
  let sector = -1;
  const half = (i) => (i % 2 ? 90 - t.straight : t.straight) / 2;
  const from = (angle, i) => Math.abs(((angle - i * 45 + 540) % 360) - 180);

  return function move(px, py) {
    let dx = px - pivot.x, dy = py - pivot.y;
    const dist = Math.hypot(dx, dy);
    if (dist > t.maxR) {
      pivot.x = px - (dx * t.maxR) / dist;
      pivot.y = py - (dy * t.maxR) / dist;
      dx = px - pivot.x;
      dy = py - pivot.y;
    }
    if (Math.hypot(dx, dy) < (sector < 0 ? t.engage : t.release)) sector = -1;
    else {
      const angle = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
      if (sector < 0 || from(angle, sector) > half(sector) + t.hyst) {
        const way = (Math.round(angle / 90) * 2) % 8;
        sector = from(angle, way) <= half(way) ? way : Math.floor(angle / 90) * 2 + 1;
      }
    }
    return sector < 0 ? [] : SECTORS[sector];
  };
}

/** The cross: four ways from the centre, outside a dead middle (a share of the radius); a corner holds two. */
export function cross(nx, ny, dead = 0.32) {
  return [ny < -dead && 'up', ny > dead && 'down', nx < -dead && 'left', nx > dead && 'right'].filter(Boolean);
}
