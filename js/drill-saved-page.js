/* Private bookmarks page: 20 records per page, answers only from owner API. */
(function(){'use strict';
 const $=id=>document.getElementById(id),detailId=new URLSearchParams(location.search).get('id');
 const query=new URLSearchParams(location.search);
 let page=Math.max(1,parseInt(query.get('page')||'1',10)||1),subject=query.get('subject')||'all';
 const allowed=['all','Quantitative Aptitude','Reasoning Ability','English Language'];
 if(!allowed.includes(subject))subject='all';
 function el(tag,cls,text){const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=String(text);return x}

 function previewText(text,max=100){
   const t=(text||'').replace(/\s+/g,' ').trim();
   if(!t)return '[Question figure]';
   return t.length>max?t.slice(0,max).trimEnd()+'.......':t;
 }
 function status(message,error=false){const x=$('saved-status');x.hidden=!message;x.textContent=message||'';x.className=error?'saved-error':'notice'}
 function validImage(uri){return typeof uri==='string'&&/^data:image\/(png|jpeg|webp|gif);base64,/.test(uri)}
 function addImage(host,uri,alt){if(!validImage(uri))return;const im=el('img','saved-figure');im.src=uri;im.alt=alt;im.loading='lazy';host.append(im)}
 function hrefList(){return 'saved-questions.html?subject='+encodeURIComponent(subject)+'&page='+encodeURIComponent(page)}
 function syncUrl(){const url=new URL(location.href);url.searchParams.delete('id');url.searchParams.set('subject',subject);url.searchParams.set('page',String(page));history.replaceState(null,'',url)}
 async function list(){
   $('saved-list-section').hidden=false;$('saved-detail-section').hidden=true;
   $('saved-subject-filter').value=subject;
   $('saved-list').replaceChildren();status('Loading saved questions…');
   try{
     const data=await DrillAPI.savedQuestions(page,subject);page=data.page||1;syncUrl();
     status('');$('saved-range').textContent=data.total?('Page '+page+' of '+data.pages+' · '+data.total+' saved question'+(data.total===1?'':'s')):'No saved questions in this subject yet.';
     if(!data.items?.length){$('saved-list').append(el('p','hint','Open Analyse on a completed mock test and click the bookmark icon to save important questions.'))}
     for(const q of data.items||[]){
       const row=el('article','saved-row'),body=el('div');
       body.append(el('h3','',previewText(q.question_text,100)));
       const meta=el('div','saved-row-meta',q.subject+' · '+q.topic+' · Saved '+new Date(q.created).toLocaleDateString('en-IN'));body.append(meta);
       const open=el('a','saved-open','Open question');open.href='saved-questions.html?id='+encodeURIComponent(q.id)+'&subject='+encodeURIComponent(subject)+'&page='+page;
       row.append(body,open);$('saved-list').append(row);
     }
     $('saved-prev').disabled=page<=1;$('saved-next').disabled=page>=data.pages;
   }catch(e){status('Unable to load saved questions: '+e.message,true)}
 }
 async function detail(id){
   $('saved-list-section').hidden=true;$('saved-detail-section').hidden=false;
   $('saved-detail').replaceChildren();$('saved-remove').disabled=true;
   $('saved-back').href=hrefList();status('Loading question…');
   try{
     const q=await DrillAPI.savedQuestion(id);status('');$('saved-remove').disabled=false;
     const host=$('saved-detail');
     host.append(el('h2','',q.topic));host.append(el('div','saved-detail-meta',q.subject+' · Saved '+new Date(q.created).toLocaleString('en-IN')));
     host.append(el('div','saved-question-text',q.question_text||''));addImage(host,q.question_image_data,'Question figure');
     (q.options||[]).forEach((option,i)=>{
       const correct=i+1===q.correct_index;
       host.append(el('div','saved-option'+(correct?' correct':''),(i+1)+'. '+option+(correct?'  ✓ Correct':'')));
     });
     host.append(el('div','saved-answer','Correct answer: Option '+q.correct_index+(q.options?.[q.correct_index-1]?' — '+q.options[q.correct_index-1]:'')));
     const source=el('div','saved-source');source.append(el('strong','', 'Question ID: '));source.append(el('span','',q.source_ref||'Not available'));
     if(q.source_ref){const copy=el('button','saved-secondary','Copy ID');copy.style.marginLeft='9px';copy.onclick=async()=>{try{await navigator.clipboard.writeText(q.source_ref);copy.textContent='Copied'}catch{copy.textContent='Copy unavailable'}};source.append(copy)}
     host.append(source);
     const solution=el('div','saved-solution');solution.append(el('h3','', 'Solution from source PDF'));
     if(q.answer_note)solution.append(el('div','saved-solution-text',q.answer_note));
     addImage(solution,q.answer_image_data,'Original source solution image');
     if(!q.answer_note&&!validImage(q.answer_image_data))solution.append(el('p','hint','No source solution available for this question.'));
     host.append(solution);
     $('saved-remove').onclick=async()=>{
       if(!confirm('Remove this question from your saved questions?'))return;
       $('saved-remove').disabled=true;
       try{await DrillAPI.removeSavedQuestion(q.question_id);location.href=hrefList()}
       catch(e){status('Could not remove bookmark: '+e.message,true);$('saved-remove').disabled=false}
     };
   }catch(e){status('Unable to open saved question: '+e.message,true)}
 }
 if(!DrillAPI.auth()){location.replace('index.html?unlock=1');return}
 $('saved-prev').onclick=()=>{if(page>1){page--;list()}};
 $('saved-next').onclick=()=>{page++;list()};
 $('saved-subject-filter').onchange=()=>{subject=$('saved-subject-filter').value;page=1;list()};
 if(detailId)detail(detailId);else list();
})();
