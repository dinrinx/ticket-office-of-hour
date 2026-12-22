import { coinAsset, coinFaceLayers } from './coin.js?entry=2';

const revealTravel = 160;
const storyTravel = 240;
const travel = revealTravel + storyTravel;
const revealEnd = revealTravel / travel;

const asset = (name, className) => coinAsset('s3', name, className);

function coinMarkup({ minutes, engraving, reverse, description }) {
  const edgePanels = 48;
  const edge = Array.from({ length: edgePanels }, (_, index) => {
    const angle = 360 * index / edgePanels;
    const light = 49 + 22 * Math.cos((angle - 135) * Math.PI / 180);
    return `<i style="--edge-angle:${angle}deg;--edge-light:${light}%"></i>`;
  }).join('');

  const coinFace = (side, title, subtitle) => {
    const sector = side === 'front' ? `
        ${asset('copper-third.svg', 'token-third')}
        ${asset('copper-final.svg', 'token-third token-third-final')}
        <div class="token-fill"></div>
    ` : '';
    return `
      <div class="token-face token-face-${side}">
        ${coinFaceLayers('s3', sector, `<strong>${title}</strong><span>${subtitle}</span>`)}
      </div>
    `;
  };

  return `
    <div class="token-figure" role="img" aria-label="${description}">
      <div class="token-camera">
        <div class="token-mesh" aria-hidden="true">
          ${edge}
          ${coinFace('front', minutes, engraving)}
          ${coinFace('back', ...reverse)}
        </div>
      </div>
    </div>
  `;
}

function sparkMarkup() {
  const marks = [
    [-135, -41, 13, 25], [-144, -21, 7, -26], [-126, 26, 11, 22],
    [119, -62, 14, -117], [142, -31, 9, -145], [131, 26, 12, 36],
    [-107, -62, 5, -5], [104, 55, 7, -91],
  ];
  return marks.map(([x, y, width, angle]) =>
    `<i style="--x:${x};--y:${y};--size:${width};--angle:${angle}deg"></i>`).join('');
}

export function tokenMarkup({ id, title }, data) {
  const { care, facts, handshakeDescription } = data;

  return `
    <section class="scene token-scene" id="${id}" aria-label="${title}" tabindex="-1"
      style="--scene-travel:${travel}vh;--scene-travel-small:${travel}svh">
      <div class="scene-pin">
        <div class="token-stage">
          ${asset('glow.svg', 'token-glow')}
          ${coinMarkup(data)}
          <div class="token-hands">
            <div class="token-hands-art" role="img" aria-label="${handshakeDescription}">
              <div class="hand-approach hand-upper">${asset('hands.jpg', 'hand-source')}</div>
              <div class="hand-approach hand-lower">${asset('hands.jpg', 'hand-source')}</div>
              <div class="hand-clasp">${asset('hands.jpg', 'hand-source')}</div>
              <div class="hand-sparks" aria-hidden="true">${sparkMarkup()}</div>
            </div>
            <div class="token-care frame">
              <h2>${care.title.map((line) => `<span>${line}</span>`).join(' ')}</h2>
              <p>${care.text}</p>
            </div>
          </div>
          <div class="token-facts frame">
            ${facts.map(({ title, text }) => `
              <article>
                <h2>${title}</h2>
                <p>${text}</p>
              </article>
            `).join('')}
          </div>
        </div>
      </div>
    </section>
  `;
}

const clamp = (value) => Math.max(0, Math.min(1, value));
const phase = (value, from, to) => clamp((value - from) / (to - from));
function ease(value, from, to) {
  const p = phase(value, from, to);
  return p * p * (3 - 2 * p);
}

export function tokenPose(progress) {
  const reveal = phase(progress, 0, revealEnd);
  const story = phase(progress, revealEnd, 1);
  const firstCoin = ease(reveal, .12, .18) * (1 - ease(story, .39, .42));
  const timer = phase(story, .12, .39);
  const arrival = ease(story, .42, .62);
  const departure = ease(story, .72, .80);
  const contact = ease(story, .585, .62) * (1 - ease(story, .72, .755));
  const hands = ease(story, .42, .465) * (1 - ease(story, .765, .80));
  const close = ease(story, .80, .90);

  return {
    tilt: 360 * phase(reveal, .18, .60),
    // The fill and engraving counter-rotate as the disk turns in its plane.
    spin: 360 * timer + 74 * ease(story, .80, 1),
    fill: 360 * timer,
    'timer-alpha': 1 - close,
    sector: 1 - ease(reveal, .60, .90),
    coin: firstCoin + close,
    final: close,
    drop: (1 - close) * ease(story, .76, .80),
    hands,
    'hand-offset': 1 - arrival + departure,
    contact,
    sparks: ease(story, .607, .62) * (1 - ease(story, .62, .68)),
    care: ease(story, .47, .60) * (1 - ease(story, .72, .80)),
  };
}

export function tokenScene(wrapper) {
  const stage = wrapper.querySelector('.token-stage');
  return {
    wrapper,
    pin: wrapper.querySelector('.scene-pin'),
    renderProgress(progress) {
      const pose = tokenPose(progress);
      stage.style.setProperty('--token-tilt', `${pose.tilt}deg`);
      stage.style.setProperty('--token-spin', `${pose.spin}deg`);
      stage.style.setProperty('--token-fill', `${pose.fill}deg`);
      const { tilt, spin, fill, ...levels } = pose;
      for (const [name, value] of Object.entries(levels)) {
        stage.style.setProperty(`--token-${name}`, value);
      }
    },
  };
}

