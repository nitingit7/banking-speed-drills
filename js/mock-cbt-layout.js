/* v12.14.2: mock-only CBT passage + question split-pane presentation.
   No source answer keys, scoring, live drill controller or source text changes. */
window.MockCBTLayout=(()=>{
  'use strict';
  let resizeObserver=null;
  function substantive(html){
    const value=String(html||'');
    if(/<(?:img|table|svg|ul|ol)\b/i.test(value))return true;
    const doc=new DOMParser().parseFromString(value,'text/html');
    return (doc.body.textContent||'').replace(/\s+/g,' ').trim().length>=150;
  }
  function section(className,ariaLabel){
    const el=document.createElement('section');el.className=className;
    el.setAttribute('aria-label',ariaLabel);return el;
  }
  function apply(host,sourceHtml){
    if(!host)return;
    document.body.classList.add('mock-cbt-mode');
    if(resizeObserver){resizeObserver.disconnect();resizeObserver=null;}
    const passageHtml=String(sourceHtml||'');
    const hasPassage=!!passageHtml.trim();
    const split=hasPassage&&substantive(passageHtml);
    const layout=document.createElement('div');
    layout.className='mock-cbt-layout'+(split?' mock-cbt-two-pane':' mock-cbt-single-pane');
    const response=section('mock-cbt-response','Question and answer options');
    // Reparent existing native question/options/review controls, keeping events intact.
    while(host.firstChild)response.append(host.firstChild);
    if(hasPassage&&window.MockRich){
      const stimulus=section('mock-cbt-reference','Shared directions and data');
      stimulus.classList.add('mock-source-passage');
      MockRich.set(stimulus,passageHtml);
      if(split)layout.append(stimulus);
      else {stimulus.classList.add('mock-cbt-short-direction');response.prepend(stimulus);}
    }
    layout.append(response);host.append(layout);
    // With a fixed-height original exam viewport each side scrolls independently;
    // on narrower/mobile viewports the two sides stack and use normal page scrolling.
    const parent=host.closest('.leftDiv');
    function size(){
      if(!layout.isConnected)return;
      if(!split||document.body.classList.contains('bankdrills-analyse-mode')||window.matchMedia('(max-width:767px)').matches){layout.style.height='';return;}
      const available=(parent?.clientHeight||0)-(parent?.querySelector('#divHeader_id')?.offsetHeight||0)-8;
      layout.style.height=available>=210?Math.round(available)+'px':'';
    }
    requestAnimationFrame(size);
    if(parent&&window.ResizeObserver){resizeObserver=new ResizeObserver(size);resizeObserver.observe(parent);}
    return layout;
  }
  return {apply,substantive};
})();
