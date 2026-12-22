import { cashierMarkup } from './process.js?s8=1';
import { coinAsset, coinFaceLayers } from './coin.js?entry=2';

export function pickupMarkup({ id }, { title, text, serials }, cashier, menuLinks) {
  const copper = coinAsset('s3', 'copper-final.svg', 'token-third');
  return `
    <section class="scene pickup-scene" id="${id}" aria-labelledby="${id}-title" tabindex="-1"
      style="--scene-travel:150vh;--scene-travel-small:150svh">
      <div class="scene-pin" aria-hidden="true"></div>
    </section>
    <div class="pickup-layer">
      <div class="pickup-pin">
        <div class="pickup-panel">
        <div class="pickup-stage frame">
          <div class="pickup-kiosk">${cashierMarkup(cashier)}</div>
          <div class="pickup-flight" role="img" aria-label="Два жетона отдельных выдач: № ${serials.join(' и № ')}">
            ${serials.map(serial => `
              <div class="pickup-coin" data-serial="${serial}">
                <div class="token-face">
                  ${coinFaceLayers('s3', copper, `<strong>60</strong><span>МИНУТ · № ${serial}</span>`)}
                </div>
              </div>
            `).join('')}
          </div>
          <div class="pickup-instruction">
            <h2 id="${id}-title">${title.map(line => `<span>${line}</span>`).join(' ')}</h2>
            <p>${text}</p>
          </div>
        </div>
        <div class="chapter-nav pickup-menu" aria-hidden="true" inert>
          <div class="chapter-progress"></div>
          <ol>${menuLinks}</ol>
        </div>
        </div>
      </div>
    </div>
  `;
}

function phase(p, start, end) {
  return Math.min(1, Math.max(0, (p - start) / (end - start)));
}

function ease(p, start, end) {
  const t = phase(p, start, end);
  return t * t * (3 - 2 * t);
}

export function pickupPose(p) {
  const grow = ease(p, 0, .28);
  const exit = ease(p, .65, .78);
  const emerge = ease(p, .28, .40);
  const flight = phase(p, .40, .78);
  return {
    rise: 1 - grow,
    kiosk: .07 + .93 * grow - .25 * exit,
    'kiosk-opacity': ease(p, 0, .04) * (1 - exit),
    'coin-opacity': ease(p, .29, .36) * (1 - ease(p, .69, .78)),
    'coin-scale': .17 + .29 * emerge + .54 * ease(p, .40, .65),
    x: .009 + .017 * emerge + .32 * flight + .27 * flight * flight,
    y: .048 - .02 * emerge - .54 * flight + .075 * flight * flight,
    spin: 18 * emerge + 332 * flight,
    instruction: ease(p, .78, .91),
  };
}

export function pickupScene(wrapper) {
  const stage = wrapper.parentElement.querySelector('.pickup-stage');
  return {
    wrapper,
    pin: wrapper.querySelector('.scene-pin'),
    renderProgress(progress) {
      for (const [key, value] of Object.entries(pickupPose(progress))) {
        stage.style.setProperty(`--pickup-${key}`, value);
      }
    },
  };
}
