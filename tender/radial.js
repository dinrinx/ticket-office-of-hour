import { assetUrl } from './assets.js';

export const radialStart = .22;

export function radialMarkup({ id, title }, facts) {
  return `
    <section class="scene radial-scene" id="${id}" aria-label="${title}" tabindex="-1"
      style="--scene-travel:140vh;--scene-travel-small:140svh">
      <div class="scene-pin">
        <div class="radial-stage frame">
          <div class="radial-star" aria-hidden="true">
            <img class="radial-rays" src="${assetUrl('s7/rays.svg')}" alt="">
            <img class="radial-core" src="${assetUrl('s7/core.svg')}" alt="">
          </div>
          <div class="radial-facts">
            ${facts.map(({ title, text }) => `<article><h2>${title}</h2><p>${text}</p></article>`).join('')}
          </div>
        </div>
      </div>
    </section>
  `;
}

function ease(p, start, end) {
  const t = Math.min(1, Math.max(0, (p - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

export function radialPose(p) {
  const retreat = ease(p, 0, radialStart);
  const rays = ease(p, radialStart, .58) * (1 - ease(p, .74, .94));
  return {
    retreat,
    'map-opacity': 1 - ease(p, .12, radialStart),
    rays,
    core: ease(p, .16, radialStart) * (1 - ease(p, .94, 1)),
    facts: ease(p, .35, .58) * (1 - ease(p, .74, .94)),
  };
}

export function radialScene(wrapper) {
  const handoff = wrapper.parentElement;
  return {
    wrapper,
    pin: wrapper.querySelector('.scene-pin'),
    activation: radialStart,
    renderProgress(progress) {
      for (const [name, value] of Object.entries(radialPose(progress))) {
        handoff.style.setProperty(`--radial-${name}`, value);
      }
    },
  };
}
