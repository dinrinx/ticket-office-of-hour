import { assetUrl } from './assets.js';
export function answerMarkup({ id, label, title, text, link }, target) {
  return `
    <section class="answer-scene" id="${id}" aria-labelledby="answer-title">
      <div class="answer-pin">
        <div class="answer-content frame">
          <p class="answer-label">${label}</p>
          <h2 id="answer-title">${title.map((line) => `<span>${line}</span>`).join(' ')}</h2>
          <div class="answer-details">
            <p>${text}</p>
            <a class="answer-link" href="#${target}">${link}</a>
          </div>
        </div>
        <div class="answer-decoration" aria-hidden="true">
          <div class="answer-ring">
            <img class="answer-band" src="${assetUrl('s2/answer-ring.svg')}" alt="">
            <img class="answer-ticks" src="${assetUrl('s2/answer-ticks.png')}" alt="">
          </div>
        </div>
      </div>
    </section>
  `;
}

function phase(progress, start, end) {
  const time = Math.max(0, Math.min(1, (progress - start) / (end - start)));
  return time * time * (3 - 2 * time);
}

export function answerScene(wrapper) {
  return {
    wrapper,
    pin: wrapper.querySelector('.answer-pin'),
    renderProgress(progress) {
      const grow = phase(progress, 0, .56);
      const settle = phase(progress, .56, 1);
      wrapper.style.setProperty('--answer-scale', .51 + .54 * grow - .05 * settle);
      wrapper.style.setProperty('--answer-entry', 1 - grow);
      wrapper.style.setProperty('--answer-details', phase(progress, .18, .84));
      wrapper.style.setProperty('--answer-ring-entry', phase(progress, .04, .56));
    },
  };
}
