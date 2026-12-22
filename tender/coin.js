import { assetUrl } from './assets.js';
export const coinAsset = (directory, name, className) =>
  `<img class="${className}" src="${assetUrl(`${directory}/${name}`)}" alt="" draggable="false">`;

export function coinFaceLayers(directory, sector, engraving) {
  return `
    ${coinAsset(directory, 'rim.svg', 'token-rim')}
    ${coinAsset(directory, 'face.svg', 'token-brass')}
    ${sector}
    ${coinAsset(directory, 'ticks.png', 'token-ticks')}
    ${coinAsset(directory, 'inner-ring.svg', 'token-ring')}
    <div class="token-engraving">${engraving}</div>
  `;
}
