import { assetUrl } from './assets.js';
const cashierLayers = ['body', 'canopy', 'sign', 'window', 'panel', 'counter', 'token', 'plinth'];

export function cashierMarkup({ title, window }) {
  return `
    <div class="process-media cashier" role="img" aria-label="${title}, ${window}">
      <img class="cashier-glow" src="${assetUrl('cashier/glow.svg')}" alt="">
      ${cashierLayers.map((layer) => `
        <img class="cashier-layer cashier-${layer}" src="${assetUrl(`cashier/${layer}.svg`)}" alt="">
      `).join('')}
      <span class="cashier-title" aria-hidden="true">${title}</span>
      <span class="cashier-number" aria-hidden="true">${window}</span>
    </div>
  `;
}

function processHeading(id, { label, title }) {
  return `
    <p class="process-label">${label}</p>
    <h2 id="${id}-title">${title.map((line) => `<span>${line}</span>`).join(' ')}</h2>
  `;
}

export function processMarkup({ id }, { issue, use, cashier }) {
  return `
    <section class="process-screen process-issue frame" id="${id}" aria-labelledby="${id}-title" tabindex="-1">
      <div class="process-copy">
        ${processHeading(id, issue)}
        <p class="process-lead">${issue.text}</p>
        <div class="process-example">
          <h3>${issue.exampleTitle}</h3>
          <p>${issue.example}</p>
        </div>
      </div>
      ${cashierMarkup(cashier)}
    </section>
    <section class="process-screen process-use frame" id="${use.id}" aria-labelledby="${use.id}-title">
      <div class="process-copy">
        ${processHeading(use.id, use)}
        <p class="process-lead">${use.text}</p>
        <p class="process-next">${use.next}</p>
      </div>
      <figure class="process-media process-transfer">
        <ol class="process-chain">
          ${use.steps.map(({ role, name, lines }, index) => `
            <li>
              <p class="process-role">${role}</p>
              <h3>${name}</h3>
              <p class="process-action">${lines.map((line) => `<span>${line}</span>`).join(' ')}</p>
              ${index < use.steps.length - 1 ? '<span class="process-arrow" aria-hidden="true">→</span>' : ''}
            </li>
          `).join('')}
        </ol>
        <figcaption>${use.caption}</figcaption>
      </figure>
    </section>
  `;
}

export function processScene(wrapper) {
  return {
    wrapper,
    pin: wrapper,
    renderProgress(progress) {
      wrapper.style.setProperty('--process-reveal', Math.min(1, progress / .15));
    },
  };
}
