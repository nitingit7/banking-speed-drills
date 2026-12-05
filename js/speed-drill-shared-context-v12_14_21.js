/* Banking Speed Drills — opt-in shared passage/DI/puzzle formatting v12.14.21.
   Plain text metadata markers are stripped from visible text. No answer content
   is loaded or changed here. Untagged existing questions remain untouched. */
(function(root){
  'use strict';
  const RE=/^\[\[BD_CONTEXT_V1\]\]\r?\n([\s\S]*?)\r?\n\[\[BD_QUESTION_V1\]\]\r?\n([\s\S]*)$/;
  const IMAGE_RIGHT='[[BD_IMAGE_RIGHT_V1]]';
  function parse(value){
    if(typeof value!=='string')return null;
    const match=RE.exec(value.replace(/^\uFEFF/,''));
    if(!match||!match[1].trim()||!match[2].trim())return null;
    let question=match[2];let imageRight=false;
    if(question.startsWith(IMAGE_RIGHT+'\n')){
      question=question.slice(IMAGE_RIGHT.length+1);imageRight=true;
    }else if(question.startsWith(IMAGE_RIGHT+'\r\n')){
      question=question.slice(IMAGE_RIGHT.length+2);imageRight=true;
    }
    if(!question.trim())return null;
    return {context:match[1],question,imageRight};
  }
  function escapeHtml(value){return String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
  function readable(value){const p=parse(value);return p?p.context+'\n\n'+p.question:String(value||'');}
  root.BDDrillContext=Object.freeze({parse,escapeHtml,readable});
})(typeof window==='object'?window:globalThis);
