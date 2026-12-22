const clamp = (value) => Math.min(1, Math.max(0, value));
// Native fragment navigation can round a fractional scene start to a pixel.
const anchorTolerance = 1;

export function startScrollProgress(scenes, renderNavigation, localScenes = []) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const allScenes = [...scenes, ...localScenes];
  let frame = null;
  let needsMeasure = true;
  let geometry = [];
  let lastNavigation = {};

  function render() {
    frame = null;
    const scrollY = window.scrollY;
    if (needsMeasure) {
      geometry = allScenes.map(({ wrapper, pin }) => {
        const bounds = wrapper.getBoundingClientRect();
        const start = bounds.top + scrollY;
        const bottom = start + bounds.height;
        const pinned = getComputedStyle(pin).position === 'sticky';
        const travel = pinned ? bounds.height - pin.offsetHeight : bounds.height;
        return { start, bottom, pinned, travel: Math.max(1, travel) };
      });
      needsMeasure = false;
    }

    let index = 0;
    allScenes.forEach(({ wrapper, renderProgress }, sceneIndex) => {
      const { start, travel } = geometry[sceneIndex];
      if (sceneIndex < scenes.length && scrollY + anchorTolerance >= start) index = sceneIndex;
      const progress = clamp((scrollY - start) / travel);
      const value = String(progress);
      if (wrapper.style.getPropertyValue('--scene-progress') !== value) {
        wrapper.style.setProperty('--scene-progress', value);
        renderProgress?.(progress);
      }
    });

    const { start, travel, pinned } = geometry[index];
    const { chapterIndex, range: [from, to], activation = 0 } = scenes[index];
    const localProgress = (scrollY - start) / travel;
    const delay = pinned ? activation : 0;
    const activeChapter = localProgress < delay && delay > 0 ? scenes[index - 1].chapterIndex : chapterIndex;
    const progress = from + (to - from) * clamp((localProgress - delay) / (1 - delay));
    const visible = scrollY + anchorTolerance >= geometry[0].start && scrollY < geometry[scenes.length - 1].bottom;
    if (activeChapter !== lastNavigation.index || progress !== lastNavigation.progress || visible !== lastNavigation.visible) {
      lastNavigation = { index: activeChapter, progress, visible };
      renderNavigation(lastNavigation);
    }
  }

  function schedule() {
    if (frame === null) frame = requestAnimationFrame(render);
  }

  function invalidate() {
    needsMeasure = true;
    schedule();
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', invalidate);
  window.addEventListener('pageshow', invalidate);
  window.addEventListener('load', invalidate);
  reducedMotion.addEventListener('change', invalidate);
  document.fonts?.ready.then(invalidate);
  const observer = new ResizeObserver(invalidate);
  observer.observe(document.body);
  allScenes.forEach(({ wrapper, pin }) => {
    observer.observe(wrapper);
    observer.observe(pin);
  });
  schedule();
}
