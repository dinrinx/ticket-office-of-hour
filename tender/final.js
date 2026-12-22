import { assetUrl } from './assets.js';

export function finalMarkup(order) {
  return `
    <section class="final-scene" id="${order.id}" aria-labelledby="final-question" tabindex="-1">
      <div class="final-pin">
        <h2 class="final-question" id="final-question">${order.question.map(line => `<span>${line}</span>`).join(' ')}</h2>
        <div class="final-card">
          <img class="final-photo" src="${assetUrl('final/product.jpg')}" alt="Латунный жетон с медным сектором и минутными насечками">
          <div class="final-product">
            <h3>${order.title}</h3>
            <p>${order.text}</p>
            <div class="final-cost"><strong>${order.duration}</strong><p>${order.cost}</p></div>
            <button class="final-cta" type="button" aria-describedby="final-note">${order.cta}</button>
            <p id="final-note" class="final-note">${order.note}</p>
            <p class="final-status" role="status"></p>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function footerMarkup({ brand, service, footerPromise, fiction, hero, links }, chapterLinks) {
  const ticks = Array.from({ length: 60 }, (_, index) => {
    const long = index % 5 === 0;
    return `<line x1="${1 + index * 10}" x2="${1 + index * 10}" y1="${long ? 1 : 12}" y2="23"
      class="${index < 40 ? 'footer-brass' : 'footer-copper'}${long ? ' footer-tall' : ''}"/>`;
  }).join('');
  return `
    <footer class="site-footer final-footer frame">
      <div class="footer-identity">
        <a href="#${hero.id}" class="footer-logo wordmark">
          <span class="footer-mark" aria-hidden="true">
            <img src="${assetUrl('final/logo-ring.svg')}" alt="">
            <img src="${assetUrl('final/logo-arc.svg')}" alt="">
          </span>${brand}
        </a>
        <p>${service}</p>
      </div>
      <p class="footer-promise">${footerPromise.join('<br>')}</p>
      <nav aria-label="Меню в подвале"><ol>${chapterLinks}</ol></nav>
      <svg class="footer-ticks" viewBox="0 0 592 24" preserveAspectRatio="none" aria-hidden="true" focusable="false">${ticks}</svg>
      <p class="footer-fiction">${fiction}</p>
      <a class="footer-top" href="#${hero.id}">${links.top}</a>
    </footer>
  `;
}

function ease(p, start, end) {
  const t = Math.min(1, Math.max(0, (p - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

export function finalPose(p) {
  const inset = ease(p, 0, .17);
  const retreat = ease(p, .17, .35);
  const exit = ease(p, .35, .52);
  const question = ease(p, .17, .52);
  return {
    panel: 1 - .18 * inset - .31 * retreat,
    radius: inset,
    lift: .025 * inset - .09 * retreat - .64 * exit,
    dark: 1 - exit,
    question,
    'question-scale': .68 + .32 * question - .05 * ease(p, .58, .68),
    'question-y': .43 * (1 - ease(p, .35, .58)),
    card: ease(p, .68, .96),
  };
}

export function finalScene(wrapper, data) {
  const handoff = wrapper.parentElement;
  const status = wrapper.querySelector('.final-status');
  wrapper.querySelector('.final-cta').addEventListener('click', () => {
    status.textContent = data.demo;
  });
  return {
    wrapper,
    pin: wrapper.querySelector('.final-pin'),
    renderProgress(progress) {
      wrapper.toggleAttribute('data-card-visible', progress > .68);
      for (const [key, value] of Object.entries(finalPose(progress))) {
        handoff.style.setProperty(`--final-${key}`, value);
      }
    },
  };
}
