/* Banking Mock v12.14.4: preserve a fixed exam shell and independent pane scroll.
   Layout sizing on render and resize only; no interval or test-clock changes. */
window.MockScrollLayout = (() => {
  'use strict';
  let scheduled = false;
  function update() {
    if (!document.body.classList.contains('mock-cbt-mode')) return;
    const screen = document.getElementById('screen-exam');
    if (!screen || getComputedStyle(screen).display === 'none') return;
    const current = document.getElementById('currentQues');
    const footer = document.getElementById('buttons-div-id');
    if (!current || !footer) return;
    const viewHeight = document.documentElement.clientHeight || window.innerHeight;
    const top = current.getBoundingClientRect().top;
    const footerTop = footer.getBoundingClientRect().top;
    if (!Number.isFinite(top) || !Number.isFinite(footerTop)) return;
    // Measure real geometry after font/browser zoom and responsive header wrapping.
    // No assumed 56px footer or 145px question header.
    const available = Math.max(85, Math.floor(Math.min(viewHeight, footerTop) - top - 3));
    const bottomSpace = Math.max(0, Math.ceil(viewHeight - footerTop));
    document.body.style.setProperty('--mock-question-height', available + 'px');
    document.body.style.setProperty('--mock-bottom-space', bottomSpace + 'px');
    // The right palette is absolutely positioned within a legacy container
    // whose bottom is NOT the viewport bottom. Measure the actual top of
    // its column instead of relying on bottom:56px and losing the last rows.
    const palette = document.querySelector('#rightDivision #col2.Rght_Section.column');
    if (palette && window.matchMedia('(min-width:768px)').matches) {
      const paletteTop = palette.getBoundingClientRect().top;
      if (Number.isFinite(paletteTop)) {
        const height = Math.max(80,Math.floor(Math.min(viewHeight,footerTop)-paletteTop-3));
        document.body.style.setProperty('--mock-palette-height',height+'px');
      }
    }
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { scheduled = false; update(); });
  }
  window.addEventListener('resize', schedule, {passive:true});
  if (window.visualViewport) window.visualViewport.addEventListener('resize', schedule, {passive:true});
  if (document.fonts?.ready) document.fonts.ready.then(schedule);
  return {schedule, update};
})();
