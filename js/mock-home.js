(function(){'use strict';
 const $=id=>document.getElementById(id),api=DrillAPI,esc=s=>String(s||''),panel=$('mock-message');let tests=[],attempts=[],saved=[],category='sectional';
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
 function drawTests(){const box=$('mock-catalogue');box.replaceChildren();
  const list=tests.filter(x=>x.category===category);
  if(!list.length){box.append(el('p','mock-empty',category==='full'?'No full mock tests have been uploaded yet. This section is ready for future full mock-test JSON files.':'No sectional mock tests available yet.'));return;}
  for(const t of list){const card=el('article','mock-test-card');const details=el('div','mock-test-info');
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
 function drawSaved(){const box=$('mock-saved');box.replaceChildren();if(!saved.length){box.append(el('p','mock-empty','No mock questions saved yet. Use the bookmark in Analyse after completing a mock test.'));return;}
  for(const s of saved){const card=el('div','mock-attempt-card'),info=el('div','mock-test-info');info.append(el('strong','',s.test_title+' · Q'+s.question_number),el('p','mock-card-meta',s.question_text));card.append(info);if(s.attempt_id)card.append(link('Open in Analyse','mock-drill.html?mode=analyse&attempt='+encodeURIComponent(s.attempt_id)+'&question='+encodeURIComponent(s.question_id)));box.append(card);}
 }
 $('btn-unlock').onclick=()=>{if(api.auth()){if(confirm('Sign out this device? Your VM history remains saved.')){api.signOut();location.href='index.html?unlock=1'}}else location.href='index.html?unlock=1'};
 document.querySelectorAll('[data-category]').forEach(b=>b.addEventListener('click',()=>{category=b.dataset.category;document.querySelectorAll('[data-category]').forEach(c=>c.classList.toggle('active',c===b));drawTests()}));
 async function load(){if(!api.auth()){msg('Sign in through Speed Drills to access your private mock tests.');
   const a=link('Sign in','index.html?unlock=1');panel.append(document.createTextNode(' '),a);$('mock-catalogue').append(el('p','mock-empty','Sign in to view available tests.'));return;}
   $('connection-state').textContent=api.auth().displayName||'Connected';try{
     const [catalog,history,bookmarks]=await Promise.all([api.request('/api/bankdrills/mocks'),api.request('/api/bankdrills/mock-attempts'),api.request('/api/bankdrills/mock-saved')]);
     tests=catalog.tests||[];attempts=history.attempts||[];saved=bookmarks.items||[];msg('');drawTests();drawSaved();
   }catch(err){msg('Unable to load mock tests: '+err.message+' — the private mock-test VM update may not be installed yet.');}
 }
 load();
})();
