export const assetUrl = (path) => new URL(`./assets/${path}`, import.meta.url).href;
