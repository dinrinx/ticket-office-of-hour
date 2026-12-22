import { assetUrl } from './assets.js';
import { chapterRange, chapters, content } from './content.js';
import { startScrollProgress } from './scroll-progress.js';
import { storyMarkup, storyScene } from './story.js?entry=2';
import { answerMarkup, answerScene } from './answer.js?entry=2';
import { tokenMarkup, tokenScene } from './token-scene.js?entry=2';
import { agingMarkup, agingScene } from './aging.js?entry=2';
import { processMarkup, processScene } from './process.js?entry=2';
import { networkMarkup, networkScene } from './network.js?entry=2';

const { brand, hero, story, answer, order, links, fiction } = content;
const chapterLinks = chapters.map(({ id, number, title }) => `
  <li><a href="#${id}"><span class="chapter-number" aria-hidden="true">${number}</span><span>${title}</span></a></li>
`).join('');

const chapterPlaceholder = ({ id, title, text, travel }) => `
  <section class="scene" id="${id}" aria-labelledby="${id}-title" tabindex="-1"
    style="--scene-travel: ${travel}vh; --scene-travel-small: ${travel}svh">
    <div class="scene-pin">
      <div class="scene-content frame">
        <h2 id="${id}-title">${title}</h2>
        <p>${text}</p>
      </div>
    </div>
  </section>
`;

document.querySelector('#tender').innerHTML = `
  <header class="site-header frame" id="${hero.id}" tabindex="-1">
    <a class="wordmark hero-brand" href="#${hero.id}">
      <span class="hero-mark" aria-hidden="true">
        <img src="${assetUrl('s1/logo-ring.svg')}" alt="">
        <img src="${assetUrl('s1/logo-arc.svg')}" alt="">
      </span>${brand}
    </a>
    <details class="site-menu">
      <summary>${links.menu}</summary>
      <nav aria-label="Меню в шапке"><ol>${chapterLinks}</ol></nav>
    </details>
  </header>
  <main>
    <section class="s1-hero frame" aria-labelledby="hero-title">
      <h1 id="hero-title">${hero.title.join('<br>')}</h1>
      <div class="intro-links">
        <a class="pill" href="#${chapters[3].id}">${links.get}</a>
        <a class="pill pill-outline" href="#${chapters[1].id}">${links.how}</a>
      </div>
      <div class="story-lead">
        <a href="#${story.id}">${links.story}</a>
        <p>${story.note}</p>
      </div>
    </section>
    ${storyMarkup(story)}
    ${answerMarkup(answer, chapters[0].id)}
    <div class="dark-chapters">
      ${tokenMarkup(chapters[0], content.token)}
      ${agingMarkup(content.aging)}
      ${processMarkup(chapters[1], content.process)}
      <div class="network-handoff">
        ${networkMarkup(content.network)}
        ${chapterPlaceholder(chapters[2])}
      </div>
      ${chapterPlaceholder(chapters[3])}
      <nav class="chapter-nav" aria-label="Разделы TENDER" hidden>
        <div class="chapter-progress" aria-hidden="true"></div>
        <ol>${chapterLinks}</ol>
      </nav>
    </div>
    <section class="panel order frame" id="${order.id}" aria-labelledby="order-title" tabindex="-1">
      <h2 id="order-title">${order.title}</h2>
      <p>${order.text}</p>
      <p class="order-note">${order.note}</p>
    </section>
  </main>
  <footer class="site-footer frame">
    <p class="wordmark">${brand}</p>
    <p>${fiction}</p>
    <nav aria-label="Меню в подвале"><ol>${chapterLinks}</ol></nav>
    <a href="#${hero.id}">${links.top}</a>
  </footer>
`;

const menu = document.querySelector('.site-menu');
const summary = menu.querySelector('summary');
menu.addEventListener('click', (event) => {
  if (event.target.closest('a')) menu.open = false;
});
document.addEventListener('click', (event) => {
  if (!menu.contains(event.target)) menu.open = false;
});
document.addEventListener('keydown', (event) => {
  if (!menu.open || event.key !== 'Escape') return;
  menu.open = false;
  summary.focus();
});

const navigation = document.querySelector('.chapter-nav');
const navLinks = [...navigation.querySelectorAll('a')];
let activeLink;
const showcaseEnd = 300 / 1440;
const processEnd = 500 / 1440;
const scenes = chapters.flatMap(({ id }, chapterIndex) => {
  const wrapper = document.getElementById(id);
  const range = chapterRange(chapterIndex);
  if (chapterIndex === 0) {
    return [
      { ...tokenScene(wrapper), chapterIndex, range: [range[0], showcaseEnd] },
      { ...agingScene(document.getElementById(content.aging.id)), chapterIndex, range: [showcaseEnd, range[1]] },
    ];
  }
  if (chapterIndex === 1) {
    const issueEnd = (range[0] + processEnd) / 2;
    return [
      { ...processScene(wrapper), chapterIndex, range: [range[0], issueEnd] },
      { ...processScene(document.getElementById(content.process.use.id)), chapterIndex, range: [issueEnd, processEnd] },
      { ...networkScene(document.getElementById(content.network.id)), chapterIndex, range: [processEnd, range[1]] },
    ];
  }
  return { wrapper, pin: wrapper.querySelector('.scene-pin'), chapterIndex, range };
});

startScrollProgress(scenes, ({ index, progress, visible }) => {
  if (navigation.hidden === visible) navigation.hidden = !visible;
  navigation.style.setProperty('--chapter-progress', progress);
  if (activeLink !== navLinks[index]) {
    activeLink?.removeAttribute('aria-current');
    activeLink = navLinks[index];
    activeLink.setAttribute('aria-current', 'location');
  }
}, [
  storyScene(document.getElementById(story.id), story.states),
  answerScene(document.getElementById(answer.id)),
]);

// Resolve an initial fragment after the module has inserted its target.
const initialAnchor = document.getElementById(location.hash.slice(1));
initialAnchor?.scrollIntoView({ behavior: 'instant' });
