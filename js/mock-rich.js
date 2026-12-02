/* Safe display of source HTML. No event handlers, scripts, arbitrary URLs or styles.
   Only already-published source images or locally owned mock image assets allowed. */
window.MockRich=(()=>{'use strict';
  const tags=new Set(['P','STRONG','B','I','EM','U','SUP','SUB','BR','SPAN','DIV','UL','OL','LI','TABLE','TBODY','THEAD','TR','TH','TD','IMG']);
  function allowedImage(s){
    try{const u=new URL(s,location.href);
      if(u.protocol!=='https:')return false;
      const guidely=(u.hostname==='cdn.guidely.in'&&u.pathname.startsWith('/editor/mockQuestions/')&&/\.(jpe?g|png|webp)$/i.test(u.pathname));
      // Source SVGs are image resources only: never insert inline <svg> markup.
      const smartkeeda=(u.origin==='https://in-maa-1.linodeobjects.com'&&
        u.pathname.startsWith('/smartkeeda-assets/testzoneassets/images/myfiles/images2/')&&
        /\.(svg|jpe?g|png|webp)$/i.test(u.pathname));
      return guidely||smartkeeda||
       (u.origin===location.origin&&u.pathname.includes('/images/mock-media/'));
    }catch(_){return false}
  }
  function cleanse(input){
    const doc=new DOMParser().parseFromString('<body>'+String(input||'')+'</body>','text/html');
    function safeNode(node){
      if(node.nodeType===3)return document.createTextNode(node.textContent||'');
      if(node.nodeType!==1||!tags.has(node.nodeName))return document.createDocumentFragment();
      if(node.nodeName==='IMG'){
        const src=node.getAttribute('src')||'';
        if(!allowedImage(src))return document.createDocumentFragment();
        const img=document.createElement('img');img.src=src;img.alt=node.getAttribute('alt')||'Source illustration';
        img.className='mock-source-image';img.loading='lazy';img.decoding='async';
        img.addEventListener('error',()=>{img.alt='Source image unavailable';img.classList.add('mock-source-image-missing')});
        return img;
      }
      const el=document.createElement(node.nodeName.toLowerCase());
      for(const child of [...node.childNodes])el.appendChild(safeNode(child));
      return el;
    }
    const fragment=document.createDocumentFragment();
    for(const child of [...doc.body.childNodes])fragment.append(safeNode(child));
    return fragment;
  }
  function set(el,html){if(el)el.replaceChildren(cleanse(html));return el}
  return {cleanse,set};
})();
