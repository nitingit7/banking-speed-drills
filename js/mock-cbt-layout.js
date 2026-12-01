/* v12.14.2: mock-only CBT passage + question split-pane presentation.
   No source answer keys, scoring, live drill controller or source text changes. */
window.MockCBTLayout=(()=>{
  'use strict';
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
    // v12.14.4: a single fixed shell controls the pane heights. Do not set
    // independent inline heights based on a legacy parent that can expand in Analyse.
    if(window.MockScrollLayout)window.MockScrollLayout.schedule();
    return layout;
  }
  return {apply,substantive};
})();
