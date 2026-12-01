/* Server-backed adapter for the user's ORIGINAL result.html and result.js layout.
 * The original renderer never sees a live question bank. It receives only
 * completed-attempt data from an owner-authenticated PocketBase result route.
 */
(function(){
  'use strict';
  const id=new URLSearchParams(location.search).get('attempt');
  const $=x=>document.getElementById(x);
  const secLabel=s=>s||'Selected Topics';
  const num=v=>Number(v)||0;
  const dur=(n)=>{n=Math.max(0,Math.round(num(n)));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')};
  const esc=x=>String(x??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const toSeconds=(a)=>{
    if(a?.sections?.length && Number.isFinite(Number(a?.practice_seconds)))return Math.max(0,Number(a.practice_seconds));
    const from=Date.parse(String(a?.started_at||''));const to=Date.parse(String(a?.finished_at||''));
    if(!Number.isFinite(from)||!Number.isFinite(to))return null;
    return Math.max(0,Math.min((to-from)/1000,num(a.total)*num(a.seconds_per_question||45)));
  };
  const subjMap=new Map();
  let currentResult=null;
  const safeDate=s=>{const dt=new Date(s);return Number.isFinite(dt.getTime())?dt.toLocaleString('en-IN'):'—'};
  function status(msg){$('result-overall').innerHTML='<h3>Your Result</h3><p>'+esc(msg)+'</p>'}
  function buildReattempt(data){
    const testKey=String(data.test_id||'');const count=Number(data.total||0);
    const subject=String(data.topic_keys?.[0]||data.sections?.[0]?.subject||'Numerical Ability');
    const per=Number(data.seconds_per_question);
    if(!testKey||!Number.isInteger(count)||count<1||count>250||!Number.isFinite(per)||per<=0){
      throw Error('Cannot prepare this mock test. Please return to the mock catalogue.');
    }
    const pending={test_key:testKey,test_title:data.test_title||'Mock Test',mode:'normal',keys:[testKey],
      count,subjects:[subject],quotas:{[subject]:count},seconds:per,section_seconds:{[subject]:per}};
    sessionStorage.setItem('bankdrills_mock_pending_start_v1',JSON.stringify(pending));
    location.href='mock-drill.html?prepare=1';
  }
  function setupHistory(testKey){
    const anchor=$('mock-history-anchor'),trigger=$('mock-history-trigger'),
      menu=$('mock-history-dropdown'),list=$('mock-history-list'),more=$('mock-history-more');
    if(!anchor||!trigger||!menu||!list||!more||!testKey)return;
    let generation=0,nextPage=1,hasMore=true,loading=false;
    function reset(){
      generation++;nextPage=1;hasMore=true;loading=false;
      menu.hidden=true;trigger.setAttribute('aria-expanded','false');
      list.replaceChildren();more.hidden=true;more.disabled=false;
    }
    function item(text,cls){const x=document.createElement('div');x.className=cls;x.textContent=text;return x;}
    async function loadPage(){
      if(loading||!hasMore||menu.hidden)return;
      const token=generation,page=nextPage;
      loading=true;more.disabled=true;more.hidden=true;
      const feedback=item('Loading attempts…','mock-history-feedback');list.append(feedback);
      try{
        const result=await DrillAPI.mockAttemptHistory(testKey,page);
        if(token!==generation||menu.hidden)return;
        feedback.remove();
        for(const a of result.attempts||[]){
          const link=document.createElement('a');link.className='mock-history-entry';
          link.href='mock-result.html?attempt='+encodeURIComponent(a.id);
          if(a.id===id){link.classList.add('current');link.setAttribute('aria-current','page');}
          const date=new Date(a.finished_at||a.started_at);
          const dateText=Number.isFinite(date.getTime())?date.toLocaleString('en-IN'):'Date unavailable';
          link.append(item(dateText,'mock-history-date'),item('Score '+Number(a.score).toFixed(2)+' · '+a.correct+' correct · '+a.wrong+' wrong','mock-history-score'));
          list.append(link);
        }
        if(page===1&&!(result.attempts||[]).length)list.append(item('No completed attempts yet.','mock-history-feedback'));
        hasMore=Boolean(result.has_more);nextPage=page+1;
      }catch(error){
        if(token!==generation||menu.hidden)return;
        feedback.textContent='Cannot load attempts: '+(error?.message||error);
      }finally{
        if(token===generation){loading=false;more.disabled=false;more.hidden=!hasMore||menu.hidden;}
      }
    }
    trigger.addEventListener('click',()=>{
      if(!menu.hidden){reset();return;}
      reset();menu.hidden=false;trigger.setAttribute('aria-expanded','true');loadPage();
    });
    more.addEventListener('click',loadPage);
    document.addEventListener('pointerdown',event=>{if(!menu.hidden&&!anchor.contains(event.target))reset()});
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!menu.hidden){reset();trigger.focus();}});
    window.addEventListener('pagehide',reset);
  }
  async function start(){
    if(!id||!DrillAPI.auth()){location.replace('index.html?unlock=1');return}
    status('Loading your completed results securely from your VM…');
    try{
      const data=await DrillAPI.result(id);
      currentResult=data;
      if(!Array.isArray(data.review)||!data.review.length)throw Error('This attempt has no completed question review');
      setupHistory(data.test_id);
      $('mock-reattempt-test')?.addEventListener('click',()=>{try{buildReattempt(data)}catch(e){status(e.message)}});
      const catalog=await DrillAPI.catalog().catch(()=>({topics:[]}));
      for(const item of catalog.topics||[])subjMap.set(String(item.key),String(item.subject));
      const groups=new Map();
      for(const q of data.review){
        const subject=secLabel(data.topic_keys?.[0]||q.topic_key||'Numerical Ability');
        if(!groups.has(subject))groups.set(subject,{sectionName:subject,totalQuestions:0,attempted:0,correct:0,wrong:0});
        const s=groups.get(subject);s.totalQuestions++;
        const selected=Number(q.selected);
        if(Number.isInteger(selected)&&selected>=1){s.attempted++;if(selected===num(q.correct_index))s.correct++;else s.wrong++}
      }
      const sections=[...groups.values()].map(s=>({
        ...s,accuracy:s.attempted?+(100*s.correct/s.attempted).toFixed(1):0,
        score:+(s.correct-s.wrong*.25).toFixed(2),totalMarks:s.totalQuestions,
        timeSpent:null,cutoff:null,passed:null,endReason:'-'
      }));
      const elapsed=toSeconds(data);
      const record={
        attemptId:id,candidateName:DrillAPI.auth()?.displayName||'Candidate',
        testName:data.test_title||'Mock Test',
        totalScore:num(data.score),totalMarks:num(data.total),totalQ:num(data.total),
        totalCorrect:num(data.correct),totalWrong:num(data.wrong),totalUnattempted:num(data.skipped),
        totalAttempted:num(data.correct)+num(data.wrong),
        overallAccuracy:num(data.correct)+num(data.wrong)?+((num(data.correct)*100)/(num(data.correct)+num(data.wrong))).toFixed(1):0,
        totalTime:elapsed,submittedAt:data.finished_at,sectionResults:sections,
        overallPassed:null,questionTimes:[],integrity:null
      };
      // Virtual storage in memory only. Does not persist the answer key or
      // overwrite the actual browser-local exam/storage records.
      const attempt={attemptId:id,submitted:true,testData:{meta:{
        examName:data.exam||'Banking Mock Test',testName:data.test_title||'Mock Test',
        allowReattempt:true
      },sections:sections.map(s=>({name:s.sectionName,questions:[]}))}};
      window.Storage={loadActiveAttempt:()=>attempt,loadTestData:()=>attempt.testData,
        getAttemptById:x=>x===id?record:null,loadAttempts:()=>[],
        saveAnalysisAttempt:()=>{},clearActiveAttempt:()=>{},loadOriginalTestData:()=>null,
        saveTestData:()=>{}};
      window.State={calculateResults:()=>record};
      window.Timer={formatDuration:dur,formatHuman:dur};
      window.Sanitiser={escapeHtml:esc};
      // Use the source project's original result renderer, preserving its
      // original scorecards, tables, and charts.
      const js=document.createElement('script');js.src='js/result-original-adapted.js?v=4';
      js.onerror=()=>status('Could not load the original result renderer. Verify the GitHub Pages upload includes js/result-original-adapted.js.');
      document.body.appendChild(js);
      // Intercept only navigation features that originally depended on
      // non-server localStorage, keeping all their visible original buttons.
      document.addEventListener('click',e=>{
        const btn=e.target.closest('#btn-home,#btn-analyse,.btn-view-attempt');
        if(!btn)return;
        e.preventDefault();e.stopImmediatePropagation();
        if(btn.id==='btn-home'){location.href='mock-tests.html';return}
        if(btn.id==='btn-analyse'){location.href='mock-drill.html?mode=analyse&attempt='+encodeURIComponent(id);return}
        if(btn.classList.contains('btn-view-attempt')){location.href='mock-drill.html?mode=analyse&attempt='+encodeURIComponent(btn.dataset.id);return}
      },true);
    } catch(e){status('Unable to load result: '+(e?.message||e));}
  }
  // explicit home-button behavior even when results fail to load
  $('btn-home')?.addEventListener('click',()=>{location.href='mock-tests.html'});
  start();
})();
