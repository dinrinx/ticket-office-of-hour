import { assetUrl } from './assets.js';
import { cityPoints, cityWaves, cityCrossings } from './city-map-data.js';

const waveStops = [.49, .62, .76, .90, 1];
const courtyard = [[0, 1], [0, 2], [0, 4], [4, 3]];

// In each wave, a point already lit at its start can send a line straight away.
// Every other point waits for the previous line in its branch to arrive.
export function cityTimeline() {
  const arrivals = new Map([[0, waveStops[0]]]);
  const sections = [courtyard.concat(cityWaves[0]), ...cityWaves.slice(1)];
  const edges = sections.flatMap((section, wave) => {
    const depth = new Map([...arrivals.keys()].map(id => [id, 0]));
    const queue = [...depth.keys()];
    const neighbors = new Map();
    for (const [from, to] of section) {
      if (!neighbors.has(from)) neighbors.set(from, []);
      if (!neighbors.has(to)) neighbors.set(to, []);
      neighbors.get(from).push(to);
      neighbors.get(to).push(from);
    }
    for (const id of queue) {
      for (const next of neighbors.get(id) ?? []) {
        if (depth.has(next)) continue;
        depth.set(next, depth.get(id) + 1);
        queue.push(next);
      }
    }

    const steps = Math.max(...section.map(([a, b]) => Math.min(depth.get(a), depth.get(b)) + 1));
    const start = waveStops[wave];
    const end = waveStops[wave + 1];
    return section.map((edge) => {
      const [a, b, x1, y1, x2, y2, opacity = .8, color = '#edce98'] = edge;
      const reverse = depth.get(a) > depth.get(b);
      const from = reverse ? b : a;
      const to = reverse ? a : b;
      const fromStep = depth.get(from);
      const begins = start + (end - start) * fromStep / steps;
      const reaches = fromStep + 1 === steps ? end : start + (end - start) * (fromStep + 1) / steps;
      arrivals.set(to, Math.min(arrivals.get(to) ?? 1, reaches));
      return {
        from, to, begins, reaches, opacity, color,
        controls: x1 === undefined ? null : reverse ? [x2, y2, x1, y1] : [x1, y1, x2, y2],
      };
    });
  });

  for (const [from, to, x1, y1, x2, y2, opacity, color] of cityCrossings) {
    const begins = Math.max(arrivals.get(from), arrivals.get(to), .62);
    edges.push({ from, to, begins, reaches: Math.min(1, begins + .07), opacity, color,
      controls: [x1, y1, x2, y2], shortcut: true });
  }

  return { edges, arrivals };
}

const { edges, arrivals } = cityTimeline();
const unit = value => Math.max(0, Math.min(1, value));

export function cityMapMarkup(seed) {
  const links = edges.map(({ from, to, controls, opacity, color, shortcut }) => {
    const [x, y] = cityPoints[from];
    const [endX, endY] = cityPoints[to];
    const segment = controls ? `C ${controls.join(' ')}` : 'L';
    return `<path class="city-edge${shortcut ? ' city-shortcut' : ''}" d="M ${x} ${y} ${segment} ${endX} ${endY}"
      pathLength="1" stroke="${color}" opacity="${opacity}"/>`;
  }).join('');
  const points = cityPoints.slice(1).map(([x, y, radius]) =>
    `<path class="city-point" d="M ${x} ${y} h .01" stroke-width="${radius * 1.7}"/>`
  ).join('');

  return `
    <div class="city-layer" aria-hidden="true">
      <div class="city-viewport">
        <div class="city-canvas">
          <svg viewBox="0 0 1440 842" preserveAspectRatio="none" focusable="false">
            <image width="1440" height="842" href="${assetUrl('s6/streets.svg')}"/>
            <image class="city-marks" width="1440" height="842" href="${assetUrl('s6/marks.svg')}"/>
            <g fill="none" stroke-linecap="round">${links}${points}</g>
          </svg>
          <span class="city-north">С</span>
        </div>
        <div class="city-seed"><span>${seed}</span></div>
      </div>
    </div>
  `;
}

export function cityMapRenderer(layer) {
  const paths = [...layer.querySelectorAll('.city-edge')];
  const dots = [...layer.querySelectorAll('.city-point')];
  const lengths = new Float64Array(paths.length);
  const lit = new Uint8Array(dots.length);
  const thresholds = dots.map((_, index) => arrivals.get(index + 1));
  return progress => {
    edges.forEach(({ begins, reaches }, index) => {
      const length = progress < begins ? 0 : progress >= reaches ? 1 : unit((progress - begins) / (reaches - begins));
      if (length === lengths[index]) return;
      const path = paths[index];
      if (!length || !lengths[index]) path.toggleAttribute('data-drawing', length > 0);
      path.style.setProperty('--drawn', length);
      lengths[index] = length;
    });

    dots.forEach((dot, index) => {
      const visible = Number(progress >= thresholds[index]);
      if (visible === lit[index]) return;
      dot.toggleAttribute('data-lit', visible === 1);
      lit[index] = visible;
    });
  };
}
