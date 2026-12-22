import { cityMapMarkup, cityMapRenderer } from './city-map.js?entry=2';

const wide = {
  size: [1140, 442], radius: 50,
  points: [[101, 135], [569, 135], [1038, 135], [327, 331], [803, 331]],
  badges: [[170, 102], [414, 297]],
};
const compact = {
  size: [340, 240], radius: 29,
  points: [[48, 63], [170, 63], [292, 63], [72, 179], [263, 179]],
  badges: [[170, 13], [147, 137]],
  lastPath: 'M 251 152 Q 232 135 224 110 Q 217 88 194 80',
};

const transfers = [
  { from: 0, to: 1, start: .10, end: .16 },
  { from: 1, to: 2, start: .16, end: .22 },
  { from: 3, to: 4, start: .238, end: .29 },
  { from: 4, to: 1, start: .29, end: .34 },
];
const activations = [[.07, .10], [.158, .17], [.215, .22], [.223, .238], [.285, .29]];
const phase = (p, start, end) => Math.max(0, Math.min(1, (p - start) / (end - start)));
const smooth = p => p * p * (3 - 2 * p);

function routeSvg(layout, size) {
  const { points, radius } = layout;
  return `
    <svg class="network-routes network-routes-${size}" viewBox="0 0 ${layout.size.join(' ')}"
      preserveAspectRatio="none" aria-hidden="true">
      <defs>${['copper', 'brass'].map(tone => `
        <marker id="network-arrow-${size}-${tone}" viewBox="0 0 8 8" refX="7" refY="4"
          markerWidth="6" markerHeight="6" orient="auto">
          <path class="network-arrow-${tone}" d="M1 1l6 3-6 3"/>
        </marker>
      `).join('')}</defs>
      ${transfers.map(({ from, to }, index) => {
        const [x1, y1] = points[from];
        const [x2, y2] = points[to];
        const length = Math.hypot(x2 - x1, y2 - y1);
        const dx = (x2 - x1) * radius / length;
        const dy = (y2 - y1) * radius / length;
        const route = index === 3 && layout.lastPath
          ? layout.lastPath : `M ${x1 + dx} ${y1 + dy} L ${x2 - dx} ${y2 - dy}`;
        const tone = index < 2 ? 'copper' : 'brass';
        return `
          <g class="network-route-${tone}" style="--ink:var(--network-edge-${index}, 0)">
            <path class="network-route-base" d="${route}" marker-end="url(#network-arrow-${size}-${tone})"/>
            <path class="network-route-active" d="${route}" pathLength="1"/>
            <path class="network-route-tip" d="${route}" marker-end="url(#network-arrow-${size}-${tone})"/>
          </g>
        `;
      }).join('')}
    </svg>
  `;
}

function position(widePoint, compactPoint) {
  const percent = (point, layout, axis) => `${point[axis] / layout.size[axis] * 100}%`;
  return `--wide-x:${percent(widePoint, wide, 0)};--wide-y:${percent(widePoint, wide, 1)};
    --compact-x:${percent(compactPoint, compact, 0)};--compact-y:${percent(compactPoint, compact, 1)}`;
}

export function networkMarkup(data) {
  return `
    <section class="scene network-scene" id="${data.id}" aria-labelledby="network-title"
      style="--scene-travel:160vh;--scene-travel-small:160svh">
      <div class="scene-pin">
        <div class="network-stage">
          <header class="network-copy network-copy-names frame">
            <p class="network-label">${data.label}</p>
            <h2 id="network-title">${data.title}</h2>
            <p>${data.intro}</p>
          </header>
          <div class="network-diagram">
            ${routeSvg(wide, 'wide')}${routeSvg(compact, 'compact')}
            <ul class="network-people" aria-label="${data.transfers}">
              ${data.people.map(({ name, role }, index) => `
                <li class="network-person ${index < 3 ? 'network-person-copper' : 'network-person-brass'}"
                  style="${position(wide.points[index], compact.points[index])};--network-light:var(--network-person-${index}, 0)">
                  <strong>${name}</strong>
                  <span>${role}</span>
                </li>`).join('')}
            </ul>
            ${data.episodes.map((text, index) => `
              <p class="network-episode" style="${position(wide.badges[index], compact.badges[index])}">${text}</p>
            `).join('')}
          </div>
          <p class="network-legend network-legend-names frame">${data.caption}</p>
          <div class="network-copy network-copy-city frame" aria-hidden="true">
            <p class="network-label">${data.label}</p>
            <p class="network-title-city">${data.title}</p>
            <p>${data.mapIntro}</p>
          </div>
          <p class="network-legend network-legend-city frame">${data.mapCaption}</p>
        </div>
      </div>
    </section>
    ${cityMapMarkup(data.seed)}
  `;
}

export function networkScene(wrapper) {
  const handoff = wrapper.parentElement;
  const drawMap = cityMapRenderer(handoff.querySelector('.city-layer'));
  const values = new Map();

  function write(name, value) {
    if (values.get(name) === value) return;
    handoff.style.setProperty(`--network-${name}`, value);
    values.set(name, value);
  }

  return {
    wrapper,
    pin: wrapper.querySelector('.scene-pin'),
    renderProgress(progress) {
      const retreat = smooth(phase(progress, .34, .49));
      write('scale', 1 - retreat * .976);
      write('names', 1 - phase(progress, .345, .398));
      write('diagram', 1 - phase(progress, .442, .49));
      write('map', smooth(phase(progress, .35, .49)));
      write('seed', phase(progress, .46, .49));

      transfers.forEach(({ start, end }, index) => write(`edge-${index}`, phase(progress, start, end)));
      activations.forEach(([start, end], index) => write(`person-${index}`, phase(progress, start, end)));
      drawMap(progress);
    },
  };
}
