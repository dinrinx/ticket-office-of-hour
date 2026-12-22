import { coinAsset, coinFaceLayers } from './coin.js?entry=2';

const travel = 130;
const splitEnd = .20;
const firstMarker = .43;
const secondMarker = .68;
const anniversary = .86;

function figure(data, after = false) {
  const { minutes, expiredMinutes, unit, issued, periods } = data;
  const sector = coinAsset('s4', 'copper.svg', 'aging-sector') +
    (after ? coinAsset('s4', 'patina.svg', 'aging-sector aging-patina') : '');
  const engraving = `
    <strong class="aging-nominal-before">${minutes}</strong>
    ${after ? `<strong class="aging-nominal-after">${expiredMinutes}</strong>` : ''}
    <span>${unit}</span>
  `;
  const caption = after
    ? periods.map((text, index) => `<span data-marker="${index}">${text}</span>`).join('')
    : issued;

  return `
    <figure class="${after ? 'aging-after' : 'aging-before'}">
      <div class="aging-coin">
        ${coinFaceLayers('s4', sector, engraving)}
      </div>
      <figcaption>${caption}</figcaption>
    </figure>
  `;
}

export function agingMarkup(data) {
  return `
    <section class="scene aging-scene" id="${data.id}" aria-labelledby="aging-title"
      style="--scene-travel:${travel}vh;--scene-travel-small:${travel}svh">
      <div class="scene-pin">
        <div class="aging-stage frame" data-marker="0" data-split="false">
          <header class="aging-heading">
            <h2 id="aging-title">${data.title}</h2>
            <p>${data.intro}</p>
          </header>
          <div class="aging-pair">
            ${figure(data)}
            <span class="aging-arrow" aria-hidden="true">→</span>
            ${figure(data, true)}
          </div>
          <p class="aging-explanation">${data.explanation.map((line) => `<span>${line}</span>`).join(' ')}</p>
        </div>
      </div>
    </section>
  `;
}

export function agingPose(progress) {
  const split = Math.min(1, Math.max(0, progress / splitEnd));
  let marker = 0;
  let months = 0;
  if (progress >= anniversary) {
    marker = 3;
    months = 12;
  } else if (progress >= secondMarker) {
    marker = 2;
    months = 9 + 3 * (progress - secondMarker) / (anniversary - secondMarker);
  } else if (progress >= firstMarker) {
    marker = 1;
    months = 4 + 5 * (progress - firstMarker) / (secondMarker - firstMarker);
  } else if (progress > splitEnd) {
    months = 4 * (progress - splitEnd) / (firstMarker - splitEnd);
  }
  return { spread: split * split * (3 - 2 * split), marker, patina: months / 12 };
}

export function agingScene(wrapper) {
  const stage = wrapper.querySelector('.aging-stage');
  return {
    wrapper,
    pin: wrapper.querySelector('.scene-pin'),
    renderProgress(progress) {
      const { spread, marker, patina } = agingPose(progress);
      stage.style.setProperty('--aging-progress', spread);
      stage.style.setProperty('--aging-color', patina);
      stage.style.setProperty('--aging-note', Math.min(1, Math.max(0, (progress - anniversary) / .06)));
      stage.dataset.marker = marker;
      stage.dataset.split = spread > 0;
    },
  };
}
