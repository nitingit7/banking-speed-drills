/* Banking Drill v12.14.17 — make the regular Speed Drill question panel end
   immediately above the existing fixed bottom action bar.
   Desktop live Speed Drill only. No other exam module, timer, data, scoring,
   palette, button, or scrolling behavior is changed. */
(function () {
  'use strict';

  const screen = document.getElementById('screen-exam');
  const question = document.getElementById('currentQues');
  const footer = document.getElementById('buttons-div-id');
  if (!screen || !question || !footer) return;

  const savedStyles = new WeakMap();
  const modified = new Set();
  let scheduled = false;
  let resizeWatch;

  function setHeight(el, px) {
    if (!el || !Number.isFinite(px) || px <= 0) return;
    const value = Math.round(px) + 'px';
    if (!savedStyles.has(el)) savedStyles.set(el, {
      value: el.style.getPropertyValue('height'),
      priority: el.style.getPropertyPriority('height')
    });
    modified.add(el);
    if (el.style.getPropertyValue('height') !== value || el.style.getPropertyPriority('height') !== 'important') {
      el.style.setProperty('height', value, 'important');
    }
  }

  function restore() {
    for (const el of modified) {
      const prev = savedStyles.get(el);
      if (!prev) continue;
      if (prev.value) el.style.setProperty('height', prev.value, prev.priority);
      else el.style.removeProperty('height');
    }
    modified.clear();
  }

  function recalc() {
    if (document.body.classList.contains('bankdrills-analyse-mode') ||
        window.matchMedia('(max-width: 767px)').matches ||
        getComputedStyle(screen).display === 'none') {
      restore();
      return;
    }

    const qRect = question.getBoundingClientRect();
    const fRect = footer.getBoundingClientRect();
    if (qRect.width < 100 || qRect.top < 0 || qRect.top >= window.innerHeight ||
        fRect.height < 20 || fRect.top <= qRect.top + 110 || fRect.top > window.innerHeight + 4) return;

    // getBoundingClientRect is in displayed pixels, while inline height is in
    // unzoomed CSS layout pixels. Derive the factor from the actual box rather
    // than assuming 100% display zoom or browser zoom.
    const qScale = qRect.height / (question.offsetHeight || 1);
    if (!(qScale > 0.3 && qScale < 4)) return;

    // Fill the question container down to the stationary bottom bar.
    setHeight(question, (fRect.top - qRect.top - 1) / qScale);

    const left = question.querySelector('#quesOuterDiv .leftDiv');
    if (!left) return;
    const lRect = left.getBoundingClientRect();
    const lScale = lRect.height / (left.offsetHeight || 1);
    if (!(lScale > 0.3 && lScale < 4) || lRect.top < qRect.top) return;

    // The visible thin line is the lower border of .leftDiv. Move it just
    // above the fixed action buttons, reclaiming the unused strip below it.
    const leftHeight = (fRect.top - lRect.top - 2) / lScale;
    if (leftHeight > 100 && leftHeight < 2000) setHeight(left, leftHeight);
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () {
      scheduled = false;
      recalc();
    });
  }

  window.addEventListener('resize', schedule, { passive: true });
  document.addEventListener('fullscreenchange', schedule);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) schedule(); });
  new MutationObserver(schedule).observe(screen, { attributes: true, attributeFilter: ['style', 'class'] });
  new MutationObserver(schedule).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  if (typeof ResizeObserver !== 'undefined') {
    resizeWatch = new ResizeObserver(schedule);
    resizeWatch.observe(footer);
    const top = document.getElementById('col1');
    if (top) resizeWatch.observe(top);
    const header = document.getElementById('sub-header');
    if (header) resizeWatch.observe(header);
  }

  schedule();
})();
