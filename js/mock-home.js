(function(){'use strict';
 const $=id=>document.getElementById(id),api=DrillAPI,esc=s=>String(s||''),panel=$('mock-message');let tests=[],attempts=[],category='sectional',availableSubject='all',availableVisible=10,savedSubject='all',savedPage=1,savedSerial=0;
 function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=String(text);return n;}
 function msg(s){panel.textContent=s;panel.hidden=!s;}
 function link(text,href,cls){const a=el('a',cls||'mock-action',text);a.href=href;return a;}
 function displayTime(sec){const n=Math.round(Number(sec)||0);return Math.floor(n/60)+' min'+(n%60?' '+n%60+' sec':'');}
 function sourceTitle(t){return t.title||'Untitled mock test';}
 function newestAttemptFor(testId){
   // Server history is newest first, but explicitly compare timestamps for safety.
   return attempts.filter(a=>a.mock_test_id===testId)
     .sort((a,b)=>Date.parse(b.started_at||'')-Date.parse(a.started_at||''));
 }
 function availableSubjectGroup(subject){
   const text=String(subject||'').trim().toLowerCase();
   if(/quantitative|numerical|mathematics|arithmetic/.test(text))return 'quant';
   if(/reasoning|logical reasoning/.test(text))return 'reasoning';
   if(/english/.test(text))return 'english';
   return '';
 }
 function availableTestMatchesSubject(test,selected){
   if(selected==='all')return true;
   const fields=[test.subject];
   // If a future catalogue exposes multiple section subjects, honour them without
   // inferring categories from free-form test titles or changing source data.
   if(Array.isArray(test.sections))for(const s of test.sections)fields.push(typeof s==='string'?s:(s&&s.subject));
   return fields.some(subject=>{
     if(typeof subject!=='string')return false;
     if(availableSubjectGroup(subject)===selected)return true;
     // Supports a combined subject field such as 'Quantitative Aptitude / English'.
     return subject.split(/[,;/|&]+/).some(part=>availableSubjectGroup(part)===selected);
   });
 }
 function drawAvailableFilter(){
   document.querySelectorAll('[data-available-subject]').forEach(button=>{
     const selected=button.dataset.availableSubject===availableSubject;
     button.classList.toggle('active',selected);
     button.setAttribute('aria-pressed',String(selected));
   });
 }
 function drawTests(){const box=$('mock-catalogue');box.replaceChildren();
  const more=$('mock-available-more'),count=$('mock-available-count');
  const categoryTests=tests.filter(x=>x.category===category);
  const list=categoryTests.filter(x=>availableTestMatchesSubject(x,availableSubject));
  // Paginate AFTER both filters. Keep catalogue order and existing per-test actions.
  const visible=list.slice(0,availableVisible);
  count.textContent=list.length?'Showing '+visible.length+' of '+list.length+' mock test'+(list.length===1?'':'s'):'';
  more.hidden=visible.length>=list.length;
  more.disabled=more.hidden;
  if(!list.length){
    const message=categoryTests.length?(availableSubject==='all'?'No mock tests are currently available.':'No '+({quant:'Quantitative Aptitude',reasoning:'Reasoning',english:'English'}[availableSubject]||'matching')+' mock tests are available in this category.'):(category==='full'?'No full mock tests have been uploaded yet. This section is ready for future full mock-test JSON files.':'No sectional mock tests available yet.');
    box.append(el('p','mock-empty',message));return;
  }
  for(const t of visible){const card=el('article','mock-test-card');const details=el('div','mock-test-info');
    details.append(el('strong','',sourceTitle(t)),el('p','mock-card-meta',t.exam+' · '+t.subject+' · '+t.language),
      el('p','mock-card-meta',t.total_questions+' questions · '+displayTime(t.duration_seconds)+' · '+t.maximum_marks+' marks'));
    const past=newestAttemptFor(t.id);
    const live=past.find(a=>a.status==='active');
    const latestCompleted=past.find(a=>a.status==='completed');
    let action;
    if(live){
      action=link('Resume Test','mock-drill.html?attempt='+encodeURIComponent(live.id));
      details.append(el('p','mock-card-meta','In progress · started '+new Date(live.started_at).toLocaleString('en-IN')));
    }else if(latestCompleted){
      action=link('View Result','mock-result.html?attempt='+encodeURIComponent(latestCompleted.id));
      details.append(el('p','mock-card-meta','Latest attempt: '+new Date(latestCompleted.finished_at||latestCompleted.started_at).toLocaleString('en-IN')+' · Score '+Number(latestCompleted.score).toFixed(2)+' / '+t.maximum_marks));
    }else{
      action=el('button','mock-action','Start Test');action.type='button';
      action.onclick=()=>{
        const subject=t.subject,per=Number(t.duration_seconds)/Number(t.total_questions);
        const pending={test_key:t.id,test_title:t.title,mode:'normal',keys:[t.id],count:t.total_questions,subjects:[subject],quotas:{[subject]:t.total_questions},seconds:per,section_seconds:{[subject]:per}};
        sessionStorage.setItem('bankdrills_mock_pending_start_v1',JSON.stringify(pending));location.href='mock-drill.html?prepare=1';
      };
    }
    card.append(details,action);box.append(card);
  }
 }
 function drawAttempts(){const box=$('mock-attempts');if(!box)return;box.replaceChildren();if(!attempts.length){box.append(el('p','mock-empty','You have not attempted a mock test yet.'));return}
  for(const a of attempts){const row=el('article','mock-attempt-card');const detail=el('div','mock-test-info');detail.append(el('strong','',a.test_title),
    el('p','mock-card-meta',new Date(a.started_at).toLocaleString('en-IN')+' · '+(a.status==='completed'?'Score '+Number(a.score).toFixed(2)+' / '+a.total:'In progress · Question '+(Number(a.current_index)+1))));
    row.append(detail,link(a.status==='completed'?'View Results':'Resume Test',a.status==='completed'?'mock-result.html?attempt='+encodeURIComponent(a.id):'mock-drill.html?attempt='+encodeURIComponent(a.id)));box.append(row);
  }
 }
 function drawSaved(items){
   const box=$('mock-saved');box.replaceChildren();
   if(!items.length){
     box.append(el('p','mock-empty',savedSubject==='all'?'No mock questions saved yet. Use the bookmark in Analyse after completing a mock test.':'No saved mock questions in this subject.'));
     return;
   }
   for(const s of items){
     const card=el('div','mock-attempt-card'),info=el('div','mock-test-info');
     info.append(el('strong','',s.test_title+' · Q'+s.question_number),el('p','mock-card-meta',s.question_text));
     card.append(info);
     if(s.attempt_id)card.append(link('Open in Analyse','mock-drill.html?mode=analyse&attempt='+encodeURIComponent(s.attempt_id)+'&question='+encodeURIComponent(s.question_id)));
     box.append(card);
   }
 }
 function drawSavedFilter(){
   document.querySelectorAll('[data-saved-subject]').forEach(button=>{
     const selected=button.dataset.savedSubject===savedSubject;
     button.classList.toggle('active',selected);
     button.setAttribute('aria-pressed',String(selected));
   });
 }
 async function loadSaved(targetPage){
   const requestId=++savedSerial;
   const requestedSubject=savedSubject;
   $('mock-saved-feedback').textContent='Loading saved questions…';
   $('mock-saved').replaceChildren();
   $('mock-saved-prev').disabled=true;$('mock-saved-next').disabled=true;
   try{
     const result=await api.request('/api/bankdrills/mock-saved/paged?subject='+encodeURIComponent(requestedSubject)+'&page='+encodeURIComponent(targetPage));
     if(requestId!==savedSerial||requestedSubject!==savedSubject)return;
     savedPage=Number(result.page)||1;
     const pages=Math.max(1,Number(result.pages)||1);
     const total=Math.max(0,Number(result.total)||0);
     drawSaved(result.items||[]);
     $('mock-saved-page-info').textContent='Page '+savedPage+' of '+pages;
     $('mock-saved-feedback').textContent=total+' saved question'+(total===1?'':'s')+(savedSubject==='all'?'':' in this subject')+' · 10 per page';
     $('mock-saved-prev').disabled=savedPage<=1;
     $('mock-saved-next').disabled=savedPage>=pages;
   }catch(err){
     if(requestId!==savedSerial)return;
     $('mock-saved').replaceChildren();
     $('mock-saved-feedback').textContent='Could not load saved mock questions: '+err.message;
     $('mock-saved-page-info').textContent='Unavailable';
   }
 }
 document.querySelectorAll('[data-saved-subject]').forEach(button=>button.addEventListener('click',()=>{
   savedSubject=button.dataset.savedSubject;
   savedPage=1;drawSavedFilter();loadSaved(1);
 }));
 $('mock-saved-prev').addEventListener('click',()=>{if(savedPage>1)loadSaved(savedPage-1)});
 $('mock-saved-next').addEventListener('click',()=>{if(!$('mock-saved-next').disabled)loadSaved(savedPage+1)});
 $('mock-available-more').addEventListener('click',()=>{if(!$('mock-available-more').disabled){availableVisible+=10;drawTests();}});
 $('btn-unlock').onclick=()=>{if(api.auth()){if(confirm('Sign out this device? Your VM history remains saved.')){api.signOut();location.href='index.html?unlock=1'}}else location.href='index.html?unlock=1'};
 document.querySelectorAll('[data-category]').forEach(b=>b.addEventListener('click',()=>{category=b.dataset.category;availableVisible=10;document.querySelectorAll('[data-category]').forEach(c=>c.classList.toggle('active',c===b));drawTests()}));
 document.querySelectorAll('[data-available-subject]').forEach(button=>button.addEventListener('click',()=>{
   availableSubject=button.dataset.availableSubject;
   availableVisible=10;drawAvailableFilter();drawTests();
 }));
 async function load(){if(!api.auth()){msg('Sign in through Speed Drills to access your private mock tests.');
   const a=link('Sign in','index.html?unlock=1');panel.append(document.createTextNode(' '),a);$('mock-catalogue').append(el('p','mock-empty','Sign in to view available tests.'));return;}
   $('connection-state').textContent=api.auth().displayName||'Connected';
   drawSavedFilter();loadSaved(1);try{
     const [catalog,history]=await Promise.all([api.request('/api/bankdrills/mocks'),api.request('/api/bankdrills/mock-attempts')]);
     tests=catalog.tests||[];attempts=history.attempts||[];msg('');drawTests();
   }catch(err){msg('Unable to load mock tests: '+err.message+' — the private mock-test VM update may not be installed yet.');}
 }
 load();
})();
