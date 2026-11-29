/* VM-backed bookmarks. Never put answers in the active exam UI. */
window.DrillBookmarks=(()=>{
  let currentAttempt='',saved=new Set(),loaded=false,loading=null;
  const nodes=new Set();
  function paint(node){
    const yes=saved.has(node.dataset.questionId);
    node.classList.toggle('is-saved',yes);
    node.setAttribute('aria-label',yes?'Saved question':'Question not saved');
    node.setAttribute('title',loaded?(yes?'Saved to your account':'Not saved to your account'):'Checking saved-question status');
    if(node.tagName==='BUTTON')node.setAttribute('aria-pressed',String(yes));
  }
  function update(){for(const el of [...nodes]){if(!el.isConnected)nodes.delete(el);else paint(el)}}
  async function load(attempt){
    if(!attempt)return;
    if(currentAttempt===attempt&&loaded)return;
    if(currentAttempt===attempt&&loading)return loading;
    currentAttempt=attempt;loaded=false;saved=new Set();update();
    loading=DrillAPI.savedStatus(attempt).then(data=>{
      if(currentAttempt!==attempt)return;
      saved=new Set(data.question_ids||[]);loaded=true;update();
    }).catch(err=>{
      if(currentAttempt===attempt){loaded=false;update()}
      throw err;
    }).finally(()=>{if(currentAttempt===attempt)loading=null});
    return loading;
  }

  let toastTimer=null,toastNode=null;
  function toast(message){
    try{
      if(!toastNode){
        toastNode=document.createElement('div');
        toastNode.className='drill-bookmark-toast';
        toastNode.setAttribute('role','status');
        toastNode.setAttribute('aria-live','polite');
        document.body.append(toastNode);
      }
      toastNode.textContent=message;
      toastNode.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer=setTimeout(()=>{toastNode&&toastNode.classList.remove('show')},1600);
    }catch(_e){}
  }
  function glyph(){
    const ns='http://www.w3.org/2000/svg';const svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
    const path=document.createElementNS(ns,'path');path.setAttribute('d','M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z');
    svg.append(path);return svg;
  }
  function badge(questionId,options={}){
    if(!questionId)return null;
    const editable=!!options.editable;
    // Live mock tests must have no bookmark indicator, including when an
    // older cached exam controller asks for a read-only badge.
    // Completed-attempt Analyse always uses editable:true after setting its
    // bankdrills-analyse-mode class and retains full bookmark functionality.
    if(!editable&&!document.body.classList.contains('bankdrills-analyse-mode'))return null;
    const el=document.createElement(editable?'button':'span');
    el.className='drill-bookmark'+(editable?' drill-bookmark-button':' drill-bookmark-readonly');
    if(editable)el.type='button';
    el.dataset.questionId=questionId;
    el.append(glyph());nodes.add(el);paint(el);
    if(editable){
      el.addEventListener('click',async()=>{
        if(el.disabled)return;
        el.disabled=true;
        try{
          const removing=saved.has(questionId);
          if(removing)await DrillAPI.removeSavedQuestion(questionId);
          else await DrillAPI.saveQuestion(options.attempt,options.index);
          if(removing)saved.delete(questionId);else saved.add(questionId);
          loaded=true;update();
          toast(removing?'Question is Unsaved':'Question is Saved');
        }catch(err){
          el.title='Bookmark not changed: '+err.message;
          options.onError?.(err.message);
        }finally{el.disabled=false;paint(el)}
      });
    }
    return el;
  }
  return {load,badge,isSaved:id=>saved.has(id)};
})();
