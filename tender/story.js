import { assetUrl } from './assets.js';
const asset = (name, className = '') =>
  `<img class="${className}" src="${assetUrl(`s1/${name}`)}" alt="" draggable="false">`;

function layers(states, getText, className) {
  return `<span class="${className} story-layers">${states.map((state, index) =>
    `<span style="opacity: var(--story-state-${index}, ${index === 0 ? 1 : 0})">${getText(state)}</span>`
  ).join('')}</span>`;
}

export function storyMarkup({ id, title, names, states }) {
  const coins = names.map((name, index) => `
    <div class="story-coin">
      ${asset('rim.svg', 'coin-rim')}
      ${asset('face.svg', 'coin-face')}
      ${asset('ticks.png', 'coin-ticks')}
      ${asset('inner-ring.svg', 'coin-ring')}
      <div class="coin-type">
        <strong>${name}</strong>
        ${layers(states, ({ roles }) => roles[index], 'coin-role')}
      </div>
    </div>
  `).join('');

  return `
    <section class="story-scene" id="${id}" aria-labelledby="story-title" tabindex="-1">
      <div class="story-pin">
        <div class="story-panel">
          <h2 id="story-title">${title}</h2>
          <div class="story-motion" aria-hidden="true">
            <div class="story-surface">
              ${asset('reflection.svg', 'story-reflection')}
              ${asset('warm-reflection.svg', 'story-warm')}
              ${[1, 2, 3, 4].map((i) => asset(`orbit-${i}.svg`, `story-orbit story-orbit-${i}`)).join('')}
            </div>
            <div class="story-pair">
              <div class="story-bridge"></div>
              ${coins}
            </div>
            ${layers(states, ({ caption }) => caption, 'story-caption')}
          </div>
          <ol class="story-transcript">
            ${states.map(({ roles, caption }) => `
              <li>
                <p>${names.map((name, index) => `${name} — ${roles[index]}.`).join(' ')}</p>
                <p>${caption}</p>
              </li>
            `).join('')}
          </ol>
        </div>
      </div>
    </section>
  `;
}

const unit = (value) => Math.max(0, Math.min(1, value));
const phase = (value, from, to) => unit((value - from) / (to - from));
const ease = (value) => value * value * (3 - 2 * value);

export function storyScene(wrapper, states) {
  const panel = wrapper.querySelector('.story-panel');

  return {
    wrapper,
    pin: wrapper.querySelector('.story-pin'),
    renderProgress(progress) {
      const approach = ease(phase(progress, 0, .20));
      const retreat = ease(phase(progress, .90, 1));
      const story = phase(progress, .20, .83);
      let angle = states[0].angle;
      const fades = states.slice(1).map((pose, index) => {
        const previous = states[index];
        const turn = ease(phase(story, Math.max(previous.at, pose.at - .14), pose.at));
        angle += (pose.angle - previous.angle) * turn;
        return ease(phase(story, pose.at, pose.at + .045));
      });

      panel.style.setProperty('--approach', approach);
      panel.style.setProperty('--retreat', retreat);
      panel.style.setProperty('--angle', `${angle}deg`);
      [1, ...fades].forEach((opacity, index) => {
        panel.style.setProperty(`--story-state-${index}`, opacity - (fades[index] ?? 0));
      });
    },
  };
}
