/* v12.14.2: mock-only actions guarded against stale background responses.
   Live drill controller for the EXACT original exam.html DOM/CSS supplied by user.
   Original js/exam.js is intentionally NOT loaded: it uses client-side question banks,
   local scoring and clock. PocketBase exclusively owns questions/answers/timing. */
(function(){
  'use strict';
  const $=name=>document.getElementById(name);
  const pendingKey='bankdrills_mock_pending_start_v1';
  const params=new URLSearchParams(location.search);
  let attemptId=params.get('attempt'), pending=null, state=null, offset=0;
  let busy=false,refreshing=false,lastChoice=null;
  // v12.14.14: a strictly ordered mutation queue. The screen may advance
  // optimistically, but server writes are never sent out of sequence.
  let actionTail=Promise.resolve(),pendingActions=0,actionGeneration=0,recoveringActions=false;
  let lastDisplayMs=null;
  // Stale background snapshots must never overwrite a newer user action.
  let mutationEpoch=0, savePending=0, lastSnapshotMs=0, paletteStamp='';
  let queuedPaletteTarget=null;
  // Only the question statements/options are prefetched, never answer keys or solutions.
  // Preloading is read-only; all navigation and scoring remain VM-authoritative.
  const questionCache=new Map(),savedChoices=new Map(),savedSeconds=new Map();
  // v12.14.13: the preload previously made ONE silent request. Any temporary
  // error or delayed response permanently disabled the fast-navigation cache.
  // Retry safely (read-only questions/options only), and expose timing/counts
  // for troubleshooting without exposing answers, tokens or question content.
  let preloadTask=null,preloadRetry=null,preloadFailures=0,preloadErrorsTotal=0,preloadLastError='',preloadLastMs=null;
  let wantedTransition=null, lastMove={type:'none',cached:null,serverMs:null};
  const preloadStats=()=>({status:preloadTask?'loading':questionCache.size>=Number(state?.total||Infinity)?'ready':preloadFailures?'retrying':'pending',
    cached:questionCache.size,total:Number(state?.total||0),failures:preloadFailures,totalFailures:preloadErrorsTotal,lastMove,pendingActions,displayMs:lastDisplayMs,
    lastRequestMs:preloadLastMs,lastError:preloadLastError});
  window.BankingMockNavigationDiagnostics=()=>Object.freeze(preloadStats());
  function rememberQuestion(snap){
    if(!snap||!Number.isInteger(Number(snap.current_index)))return;
    const index=Number(snap.current_index);
    if(snap.question)questionCache.set(index,snap.question);
    savedChoices.set(index,snap.choice??null);
    savedSeconds.set(index,Math.max(0,Number(snap.question_time_seconds)||0));
  }
  function schedulePreloadRetry(){
    if(preloadRetry||state?.status!=='active'||!DrillAPI.auth()?.token)return;
    // A transient server/network issue should not permanently disable fast
    // navigation, as happened on some larger provider-specific mocks.
    const wait=Math.min(12000,500*Math.pow(2,Math.min(preloadFailures-1,5)));
    preloadRetry=setTimeout(()=>{preloadRetry=null;preloadQuestions()},wait);
  }
  function preloadQuestions(){
    if(!attemptId||state?.status!=='active'||!DrillAPI.mockQuestionCatalog)return Promise.resolve(false);
    if(questionCache.size>=state.total)return Promise.resolve(true);
    if(preloadTask)return preloadTask;
    if(preloadRetry){clearTimeout(preloadRetry);preloadRetry=null;}
    const startedAt=performance.now(),expectedId=attemptId,expectedTest=state.test_id;
    preloadTask=(async()=>{
      const result=await DrillAPI.mockQuestionCatalog(expectedId);
      if(result.attempt_id!==expectedId||result.test_id!==expectedTest||
         !Array.isArray(result.questions)||result.questions.length!==state.total)
        throw Error('Question catalogue mismatch');
      // Validate everything before adding anything to the live cache. Never
      // accept an answer key or solution in the pre-exam catalogue.
      const ready=new Map();
      for(const q of result.questions){
        if(!q||!Number.isInteger(q.index)||q.index<0||q.index>=state.total||
           ready.has(q.index)||!Array.isArray(q.options_html)||q.options_html.length!==5||
           typeof q.question_html!=='string'||typeof q.shared_passage_html!=='string'||
           Object.hasOwn(q,'correct_index')||Object.hasOwn(q,'solution_html')||
           Object.hasOwn(q,'answer_key')||Object.hasOwn(q,'solutions'))
          throw Error('Question catalogue contains invalid data');
        ready.set(q.index,q);
      }
      for(const [i,q] of ready)questionCache.set(i,q);
      preloadFailures=0;preloadLastError='';preloadLastMs=Math.round(performance.now()-startedAt);
      // If a user pressed Next while preload was still running, display the
      // destination the moment the cache arrives, without waiting for the
      // independent server navigation confirmation.
      const pending=wantedTransition;
      if(pending&&pendingActions>0&&state?.status==='active'&&state.current_index===pending.from&&
         questionCache.has(pending.index)){
        if(showImmediateQuestion(pending.index,pending.stagedAnswer)){wantedTransition=null;lastMove={...lastMove,cached:true};}
      }
      return true;
    })().catch(err=>{
      preloadFailures++;preloadErrorsTotal++;preloadLastError=String(err?.message||err).slice(0,120);
      preloadLastMs=Math.round(performance.now()-startedAt);
      schedulePreloadRetry();return false;
    }).finally(()=>{preloadTask=null});
    return preloadTask;
  }
  function previewTransition(index,stagedAnswer,type){
    const from=state?.current_index;
    if(showImmediateQuestion(index,stagedAnswer)){wantedTransition=null;lastMove={type,cached:true,serverMs:null};return true;}
    lastMove={type,cached:false,serverMs:null};
    wantedTransition={index,from,stagedAnswer};
    // Restart/attach to the failed or in-flight preload without blocking the
    // authoritative POST request and without spinning extra requests.
    if(!preloadTask)preloadQuestions();
    return false;
  }
  function showImmediateQuestion(index,stagedAnswer){
    if(!state||state.status!=='active'||!questionCache.has(index))return false;
    const prev=state.current_index;
    savedSeconds.set(prev,questionClockElapsed());
    const statuses=[...(state.statuses||[])];
    if(stagedAnswer){
      savedChoices.set(prev,stagedAnswer.choice);
      statuses[prev]=stagedAnswer.mark
        ?(stagedAnswer.choice?'answered-marked':'marked')
        :(stagedAnswer.choice?'answered':'not-answered');
    }
    if(statuses[index]==='not-visited')statuses[index]='not-answered';
    state={...state,current_index:index,question:questionCache.get(index),
      statuses,choice:savedChoices.get(index)??null,question_time_seconds:savedSeconds.get(index)||0};
    const t0=performance.now();render();lastDisplayMs=Math.round(performance.now()-t0);tick();return true;
  }
  function applyServerMove(snap){
    const sameQuestion=state?.status==='active'&&snap?.status==='active'&&
      state.current_index===snap.current_index&&state.question?.id===snap.question?.id;
    const locallySelected=sameQuestion?choice():null;
    const previousSavedChoice=savedChoices.get(snap?.current_index)??null;
    const locallyDirty=sameQuestion&&locallySelected!==previousSavedChoice;
    recordActionSnapshot(snap);
    if(sameQuestion){
      // Do not rebuild the question DOM during a normal confirmation. Preserve
      // a new local selection, but reconcile an old cached selection if another
      // device has changed the server-owned answer in the meantime.
      if(locallyDirty)lastChoice=locallySelected;
      else{
        const confirmed=snap.choice??null;
        selectors('input[name=drill_option]',el=>{el.checked=Number(el.value)===Number(confirmed)&&confirmed!==null});
        lastChoice=confirmed;
      }
      updatePalette();setQuestionClock();tick();
    }else{render();tick();}
  }
  let nextExpiryRefresh=0;
  let started=false, newAttempt=false;
  // A monotonic display anchor avoids jumps from delayed API replies or wall-clock edits.
  // VM deadlines remain authoritative; this changes only the displayed countdown.
  let mainClockAnchor=null;
  let questionClock={index:-1,base:0,at:0,running:false};
  const formatQuestionTime=secs=>{
    const n=Math.max(0,Math.floor(Number(secs)||0));
    return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
  };
  function questionClockElapsed(){
    return questionClock.base+(questionClock.running&&document.visibilityState==='visible'
      ? Math.max(0,(performance.now()-questionClock.at)/1000):0);
  }
  function setQuestionClock(){
    const index=Number(state?.current_index??-1);
    const serverSeconds=Math.max(0,Number(state?.question_time_seconds)||0);
    const now=performance.now();
    const running=state?.status==='active'&&state?.question_time_running!==false&&document.visibilityState==='visible';
    if(questionClock.index!==index){
      // The question changed: start a fresh, VM-anchored stopwatch.
      const inFlight=Math.min(1500,Math.max(0,Number(state?.__mockRttMs)||0)/2)/1000;
      questionClock={index,base:serverSeconds+(running?inFlight:0),at:now,running};
    }else{
      // Periodic GET responses can trail authenticated heartbeats. Never reset
      // a live stopwatch backwards to an older saved value on every refresh.
      const displayed=questionClockElapsed();
      if(questionClock.running!==running||serverSeconds>displayed){
        questionClock={index,base:Math.max(displayed,serverSeconds),at:now,running};
      }
    }
    drawQuestionClock();
  }
  function drawQuestionClock(){
    const el=$('drill-question-time');
    if(el&&state?.status==='active')el.textContent=formatQuestionTime(questionClockElapsed());
  }
  const create=(name,cls,text)=>{const el=document.createElement(name);if(cls)el.className=cls;if(text!==undefined)el.textContent=String(text);return el};
  const selectors=(sel,cb)=>document.querySelectorAll(sel).forEach(cb);
  const setText=(sel,s)=>selectors(sel,x=>x.textContent=String(s));
  function warn(message){
    let el=$('drill-error');
    if(!el){el=create('div');el.id='drill-error';el.setAttribute('role','alert');el.style.cssText='position:fixed;top:50px;left:50%;transform:translateX(-50%);z-index:100000003;background:#fff5f5;border:1px solid #bf3333;color:#921616;padding:12px 18px;box-shadow:0 3px 16px #0003;max-width:min(90vw,650px);font:14px Arial';document.body.appendChild(el)}
    el.textContent=String(message?.message||message);clearTimeout(el._timeout);el._timeout=setTimeout(()=>el.remove(),6000);
  }
  // Routine navigation should feel instantaneous and must not overlay the exam
  // with messages such as "Saving answer and opening next question…".
  // Real failures still go through the visible warn() error message.
  function actionStatus(_message){}
  function updateActionStatus(_message){}
  // Send mutations one by one, preserving exact click order. A failure makes
  // later queued mutations unsafe (their indices may no longer match): discard
  // them and reload PocketBase's actual state. Never blindly repeat writes.
  function queueMutation(kind,request){
    pendingActions++;
    const generation=actionGeneration;
    actionTail=actionTail.catch(()=>{}).then(async()=>{
      if(generation!==actionGeneration)return;
      const began=performance.now();
      const snapshot=await request();
      if(generation!==actionGeneration)return;
      lastMove={...lastMove,type:kind,serverMs:Math.round(performance.now()-began)};
      pendingActions--;
      // Do not let an earlier acknowledgement replace a later cached screen.
      // Reconcile the authoritative snapshot when the final write commits.
      if(pendingActions===0){
        wantedTransition=null;
        applyServerMove(snapshot);
      }
    }).catch(async err=>{
      if(generation!==actionGeneration)return;
      actionGeneration++;
      pendingActions=0;
      wantedTransition=null;
      recoveringActions=true;
      warn('Could not confirm a mock action; reloading saved state. '+String(err?.message||err));
      try{await refresh(true)}catch(_){/* refresh displays its own warning */}
      finally{recoveringActions=false;}
    });
    return actionTail;
  }
  function acceptBackground(snap,epoch){
    if(!snap||busy||pendingActions||recoveringActions||savePending||epoch!==mutationEpoch)return false;
    const when=Date.parse(snap.server_now||'');
    if(Number.isFinite(when)&&when<lastSnapshotMs)return false;
    if(Number.isFinite(when))lastSnapshotMs=when;
    const changed=!state||snap.status!==state.status||snap.current_index!==state.current_index||
      snap.section_index!==state.section_index;
    state=snap;rememberQuestion(snap);offset=Date.parse(snap.server_now)-Date.now();
    if(changed)render();else setQuestionClock();
    tick();return true;
  }
  function recordActionSnapshot(snap){
    state=snap;rememberQuestion(snap);const when=Date.parse(snap?.server_now||'');
    if(Number.isFinite(when))lastSnapshotMs=Math.max(lastSnapshotMs,when);
    offset=Date.parse(snap.server_now)-Date.now();
  }
  function afterNavigation(){
    if(queuedPaletteTarget===null)return;
    const target=queuedPaletteTarget;queuedPaletteTarget=null;
    if(state?.status==='active'&&target!==state.current_index)queueMicrotask(()=>navigateTo(target));
  }
  function showScreen(name){
    for(const s of ['instructions','declaration','exam']){const el=$('screen-'+s);if(el)el.style.display=name===s?'block':'none'}
    // Mobile instructions/declaration may scroll; desktop presentation is unchanged.
    if(window.matchMedia('(max-width:767px)').matches){
      for(const target of [document.body,document.documentElement]){
        target.classList.toggle('screen-instructions-active',name==='instructions');
        target.classList.toggle('screen-declaration-active',name==='declaration');
      }
    }
    // Returning from the original bottom-placed Next button must not hide the table.
    window.scrollTo(0,0);document.body.scrollTop=0;document.documentElement.scrollTop=0;
    const activeBody=$(name==='instructions'?'instructions-body':name==='declaration'?'declaration-body':'quesAnsContent');
    if(activeBody)activeBody.scrollTop=0;
  }
  function applyIdentity(){
    const name=DrillAPI.auth()?.displayName||'Candidate';
    setText('.instMockName, .mockName',state?.test_title||pending?.test_title||'Banking Mock Test');
    setText('.candOrigName, .candOriginalName, .userName1, .decl-cand-name',name);
    setText('.mockCandId','Private Practice');
    if($('exam_name_h1'))$('exam_name_h1').textContent='BANKING MOCK TEST';
  }
  function sectionInfo(){return state?.active_section||{subject:'Mock Test',start:0,count:state?.total||0,seconds_per_question:state?.seconds_per_question||(state?.mode==='challenge'?30:40),deadline_at:state?.overall_deadline_at};}
  function sectionPlanSeconds(){
    if(pending?.section_seconds&&Array.isArray(pending.subjects))return pending.subjects.reduce((n,sub)=>n+(pending.quotas?.[sub]||pending.count)*Number(pending.section_seconds[sub]||pending.seconds),0);
    if(state?.sections?.length)return state.sections.reduce((n,part)=>n+Number(part.duration_seconds||0),0);
    return (pending?.count||state?.total||0)*(pending?.seconds||state?.seconds_per_question||(state?.mode==='challenge'?30:40));
  }
  function durationText(sec){const m=Math.floor(sec/60),rem=sec%60;return m+' min'+(rem?' '+rem+' sec':'')}
  function setDuration(){
    const count=pending?.count||state?.total||0,per=pending?.seconds||state?.seconds_per_question||(state?.mode==='challenge'?30:40);
    setText('.completeDuration',durationText(sectionPlanSeconds()));
    const text=$('instructions-body');if(!text)return;
    const first=text.querySelector('ol li');
    if(first)first.textContent='Maximum examination time is '+durationText(sectionPlanSeconds())+' for '+count+' questions. Each selected subject has a separate server-controlled section timer.';
    const items=[...text.querySelectorAll('li')];
    // Update only the nested palette instruction; preserve the original instruction list.
    const navigation=items.find(li=>li.textContent.includes('question number in the Question Palette')&&!li.querySelector('li'));
    if(navigation){navigation.textContent='Click any question number in the palette to revisit an answered, skipped or unvisited question. This does not save an unsaved choice; use Save & Next or Mark for Review & Next to save.'}
    const sections=items.find(li=>li.textContent.includes('shuffle between sections'));
    if(sections)sections.textContent='You may navigate within the current section. After a section is submitted or its time expires, it is locked and the next subject begins. Completed sections cannot be reopened.';
    const language=items.find(li=>li.textContent.includes('change the language during the exam'));
    if(language)language.textContent='All currently imported questions are in English. Use your private member account to view this drill.';
  }
  function makeInstructionSummary(plan,isResume=false){
    const decl=$('declaration-body');if(!decl)return;
    decl.replaceChildren();
    const mode=plan.mode==='challenge'?'🔥 Challenge':'🟢 Normal',per=plan.seconds;
    const heading=create('h3',null,plan.title||state?.test_title||pending?.test_title||'Banking Mock Test');heading.style.cssText='font-size:19px;margin:10px 0 18px';decl.append(heading);
    const table=create('table');table.className='drill-instruction-summary';table.setAttribute('aria-label','Test details');
    table.style.cssText='border-collapse:collapse;width:min(780px,100%);font-family:Arial,sans-serif;font-size:14px;margin:12px 0 18px';
    const header=create('thead'),tr=create('tr');for(const label of ['Subject / Section','No. of Questions','Time','Maximum Marks']){const th=create('th',null,label);th.style.cssText='border:1px solid #9faebe;background:#e7f2fa;padding:10px;text-align:left';tr.append(th)}header.append(tr);table.append(header);
    const rows=create('tbody');let breakdown=plan.counts||{};
    if(!Object.keys(breakdown).length)breakdown={'Selected topics':plan.count};
    for(const [subject,num] of Object.entries(breakdown)){
      const line=create('tr');for(const v of [subject,num,durationText(num*Number(plan.subject_seconds?.[subject]||per)),num]){
        const cell=create('td',null,v);cell.style.cssText='padding:10px;border:1px solid #9faebe';line.append(cell)
      }rows.append(line)
    }
    const total=create('tr');for(const v of ['Total',plan.count,durationText(Object.entries(breakdown).reduce((sum,[sub,num])=>sum+num*Number(plan.subject_seconds?.[sub]||per),0)),plan.count]){
      const cell=create('td',null,v);cell.style.cssText='padding:10px;border:1px solid #9faebe;font-weight:700;background:#f3f8fc';total.append(cell)
    }rows.append(total);table.append(rows);decl.append(table);
    const scoring=create('p',null,'Marking: +1 for correct, −0.25 for incorrect, 0 for unanswered.');decl.append(scoring);
    const directions=create('p',null,'You can visit or revisit any question in this mock by clicking its number in the question palette. A palette jump does not save a newly selected answer; use Save & Next or Mark for Review & Next to save. The server countdown continues until the mock ends.');decl.append(directions);
    const timerNote=create('p',null,isResume?'This test was started earlier. Its server clock has been running continuously, including while your browser was closed.':'Your VM starts the first section timer only after you click “I am ready to begin”. Each section has its own countdown. All timers continue even if you close the browser.');
    timerNote.style.cssText='margin-top:14px;font-weight:600';decl.append(timerNote);
  }
  function setupDeclarationButton(handler){
    const ch=$('decl-checkbox'),begin=$('readylink');
    const agreement=$('agreementMessageDef');if(agreement)agreement.textContent='I have read and understood the instructions, total test duration and question navigation.';
    if(ch&&begin){ch.checked=false;begin.disabled=true;begin.setAttribute('aria-disabled','true');ch.onchange=()=>{begin.disabled=!ch.checked;begin.setAttribute('aria-disabled',String(!ch.checked))};begin.onclick=handler}
    $('instPaginationa').onclick=()=>showScreen('declaration');
    $('PreviousInst').onclick=()=>showScreen('instructions');
  }
  function requestFullScreen(){
    if(document.fullscreenElement||!document.documentElement.requestFullscreen)return;
    // Must be invoked synchronously from a real click, before any await.
    try{const promise=document.documentElement.requestFullscreen();promise?.catch(()=>warn('Browser blocked full screen. You can press F11 to continue in full screen.'))}
    catch(_){warn('Full screen was blocked by your browser. Press F11 if needed.')}
  }
  function prepareIntro(){
    try{pending=JSON.parse(sessionStorage.getItem(pendingKey)||'null')}catch{pending=null}
    if(!DrillAPI.auth()){location.replace('index.html?unlock=1');return}
    if(!pending||!Array.isArray(pending.keys)||!Number.isInteger(pending.count)||pending.count<1||pending.count>250){location.replace('mock-tests.html');return}
    applyIdentity();setDuration();
    const counts=pending.subjects?.length>1?pending.quotas:{[pending.subjects?.[0]||'Selected topics']:pending.count};
    makeInstructionSummary({mode:pending.mode,title:pending.test_title,seconds:pending.seconds,count:pending.count,counts,subject_seconds:pending.section_seconds});
    setupDeclarationButton(async()=>{
      const begin=$('readylink');if(busy||!$('decl-checkbox')?.checked)return;
      requestFullScreen();busy=true;begin.disabled=true;
      try{
        const created=await DrillAPI.start(pending.mode,pending.keys,pending.count,pending.quotas||{},pending.section_seconds||{});
        if(!created?.id)throw new Error('The VM did not return an attempt ID');
        attemptId=created.id;history.replaceState(null,'','mock-drill.html?attempt='+encodeURIComponent(attemptId));
        sessionStorage.removeItem(pendingKey);
        state=await DrillAPI.current(attemptId);offset=Date.parse(state.server_now)-Date.now();newAttempt=true;activate();
      }catch(e){warn('Unable to start mock test: '+e.message);begin.disabled=false}
      finally{busy=false}
    });
    showScreen('instructions');
  }
  function prepareResume(){
    if(!state||state.status!=='active'){activate();return}
    preloadQuestions(); // Warm while reading instructions; no answer keys or solutions.
    applyIdentity();setDuration();
    makeInstructionSummary({mode:state.mode,title:state.test_title,seconds:state.seconds_per_question,count:state.total,counts:state.subject_counts,subject_seconds:Object.fromEntries((state.sections||[]).map(s=>[s.subject,s.seconds_per_question]))},true);
    const b=$('readylink');b.textContent='Resume mock';
    setupDeclarationButton(async()=>{
      if(busy||!$('decl-checkbox')?.checked)return;
      requestFullScreen();busy=true;b.disabled=true;
      try{state=await DrillAPI.current(attemptId);offset=Date.parse(state.server_now)-Date.now();activate()}
      catch(e){warn(e);b.disabled=false}finally{busy=false}
    });
    showScreen('declaration');
  }
  function modeText(){return 'Mock Test'}
  function showModal(key){const mod=$('modal-'+key);if(!mod)return;mod.style.display='flex';mod.setAttribute('aria-hidden','false')}
  function closeAllModals(){selectors('.bmt-modal-overlay',e=>{e.style.display='none';e.setAttribute('aria-hidden','true')})}
  window.closeAllModals=closeAllModals;
  function instructionModal(){
    const dst=$('modal-instructions-body'),src=$('instructions-body');
    if(dst&&src){dst.replaceChildren(src.cloneNode(true));}showModal('instructions');
  }
  function questionPaperModal(){
    const box=$('modal-qpaper-body');if(!box||!state)return;
    box.replaceChildren();
    box.append(create('p',null,'Use any question number in the palette to revisit answered, skipped or unvisited questions. A palette jump does not save your current unsaved choice; use Save & Next or Mark for Review & Next.'));
    const list=create('div');list.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin:16px 0';
    (state.statuses||[]).forEach((st,i)=>{const n=create('span','tipIcon numpan '+paletteClass(st),i+1);n.title='Question '+(i+1)+': '+st;list.append(n)});
    box.append(list);
    box.append(create('p',null,'Question text and options may be preloaded for fast navigation; answer keys and solutions stay private until the mock ends.'));
    showModal('qpaper');
  }
  async function submitModal(){
    if(!state||state.status!=='active')return;
    if(busy){actionStatus('Processing your previous action…');return;}
    const box=$('submit-summary'),confirm=$('btn-confirm-submit');
    showModal('submit');
    if(confirm)confirm.disabled=true;
    if(box)box.textContent='Updating question status…';
    busy=true;mutationEpoch++;updateActionStatus('Preparing submission summary…');
    try{
      // The supplied original mock exam commits the current response when Submit
      // is opened. Match that behavior without exposing scoring on the client.
      await actionTail.catch(()=>{});
      if(state.status!=='active'||recoveringActions)return;
      const currentChoice=choice();
      if(currentChoice!== (state.choice??null)){
        const status=(state.statuses||[])[state.current_index];
        const marked=status==='marked'||status==='answered-marked';
        recordActionSnapshot(await DrillAPI.answer(attemptId,state.current_index,currentChoice,marked));
      }
      if(state.status!=='active'){
        location.replace('mock-result.html?attempt='+encodeURIComponent(attemptId));return;
      }
      // Same seven-column source-project table, with real VM palette statuses.
      // One combined section keeps these totals accurate even if a drill mixes
      // subjects (the VM shuffles all selected questions together).
      const sec=sectionInfo();const sectionStatuses=(state.statuses||[]).slice(sec.start,sec.start+sec.count);
      const summaryQuestions=sectionStatuses.map(st=>({sectionIndex:0,status:st}));
      if(box&&typeof Renderer!=='undefined'&&typeof Renderer.renderSubmitSummary==='function'){
        Renderer.renderSubmitSummary(box,{sections:[{name:sec.subject}],questions:summaryQuestions});
        const counted=sectionStatuses.filter(st=>st==='answered'||st==='answered-marked').length;
        const note=create('p');
        note.style.cssText='margin:10px 0 0;font-size:12px;color:#444';
        note.textContent='Answers counted for evaluation: '+counted+' (Answered + Answered & Marked). Marked without an answer is not evaluated.';
        box.append(note);if(state.sections?.length>1){const lock=create('p',null,'Submitting this section locks '+sec.subject+' permanently. The next subject begins immediately if one remains.');lock.style.cssText='margin:7px 0;color:#ac4324;font-weight:bold;font-size:13px';box.append(lock)}
      } else if(box)box.textContent='Unable to render the source submit summary. Please refresh and retry.';
    }catch(e){warn(e);if(box)box.textContent='Could not update the summary: '+(e?.message||e)}
    finally{busy=false;actionStatus('');if(confirm&&box?.querySelector('table'))confirm.disabled=false;afterNavigation()}
  }
  async function submit(){if(!state)return;if(busy){actionStatus('Processing your previous action…');return;}busy=true;mutationEpoch++;updateActionStatus('Submitting mock test…');
    try{await actionTail.catch(()=>{});
      if(recoveringActions||state?.status!=='active')return;
      const prev=sectionInfo().subject;
      recordActionSnapshot(await DrillAPI.submit(attemptId,state.section_index??null));
      if(state.status==='completed'){location.replace('mock-result.html?attempt='+encodeURIComponent(attemptId));return}
      render();tick();warn(prev+' submitted and locked. Next section: '+sectionInfo().subject);
    }catch(e){warn(e);await refresh(true)}finally{busy=false;actionStatus('');closeAllModals();afterNavigation()}}
  function setPaletteCollapsed(on){document.body.classList.toggle('is-palette-collapsed',on);selectors('.expand_icon',el=>el.style.display=on?'block':'none');sessionStorage.setItem('bankdrills_palette_collapsed',on?'1':'0')}
  function setupChrome(){
    for(const key of ['VI','VIMbl'])$(key)?.addEventListener('click',instructionModal);
    for(const key of ['viewQPButton','viewQPButtonMbl'])$(key)?.addEventListener('click',questionPaperModal);
    for(const key of ['viewQuesInstru','viewGrpInstru','viewSecInstru','viewGrpInstruDiv','viewSecInstruDiv','viewQuesInstruDiv'])$(key)?.addEventListener('click',instructionModal);
    for(const m of ['instructions','qpaper','submit']){
      const mod=$('modal-'+m);
      mod?.addEventListener('click',e=>{if(e.target===mod)closeAllModals()});
    }
    $('btn-cancel-submit-x')?.addEventListener('click',closeAllModals);
    $('btn-cancel-submit')?.addEventListener('click',closeAllModals);
    $('btn-confirm-submit')?.addEventListener('click',submit);
    for(const key of ['finalSubmit','finalSubmitMbl'])$(key)?.addEventListener('click',submitModal);
    for(const key of ['clearResponse','clearResponseMbl'])$(key)?.addEventListener('click',()=>{if(busy){actionStatus('Processing your previous action…');return;}selectors('input[name=drill_option]',el=>el.checked=false);saveChoice(null)});
    for(const key of ['underreview','underreviewMbl'])$(key)?.addEventListener('click',()=>advance(true));
    for(const key of ['savenext','savenextMbl'])$(key)?.addEventListener('click',()=>advance(false));
    selectors('.collapse_icon',el=>el.addEventListener('click',()=>setPaletteCollapsed(true)));
    selectors('.expand_icon, #showdet',el=>el.addEventListener('click',()=>setPaletteCollapsed(false)));
    if(sessionStorage.getItem('bankdrills_palette_collapsed')==='1')setPaletteCollapsed(true);
    $('btn-close-image-lightbox')?.addEventListener('click',closeAllModals);
    $('modal-image-lightbox')?.addEventListener('click',closeAllModals);
    document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAllModals()});
  }
  function configureExam(){
    applyIdentity();setDuration();showScreen('exam');
    if(window.Renderer?.applyUiScale) window.Renderer.applyUiScale();
    // Preserve the original arrangement and assets; update only labels tied to source demo data.
    setText('.groupName','Mock Test');
    setText('#Physics, #viewSection b','Mock Test');
    setText('.subjectName','Mock Test');
    // Use the user's original three exam section buttons. Never recreate the layout.
    selectors('#sections .subject-name',(el,i)=>{if(i)el.style.display='none';});
    updateSectionChrome();
    const type=$('questiontype-details_id');if(type){const label=type.querySelector('.questionType');if(label){const rest=type.lastChild;if(rest?.nodeType===3)rest.textContent='MCQ';}else type.textContent='Question Type: MCQ'}
    setText('.negativeMarks~font','0.25');
    if($('q-timer'))$('q-timer').style.display='none';
    const extras=create('style');extras.id='bankdrills-data-only-css';
    extras.textContent='\n.drill-question-image { max-width:100%;max-height:400px;object-fit:contain;cursor:zoom-in;display:block;margin:7px 0 }\n.drill-text-question { white-space:pre-wrap }\n';
    document.head.append(extras);
    setupChrome();
    started=true;
  }
  function updateSectionChrome(){
    if(!state)return;
    const plan=state.sections?.length?state.sections:[{subject:'Mock Test',start:0,count:state.total,closed:false}];
    const active=state.section_index||0;
    for(let i=0;i<3;i++){
      const el=$('sectionId'+i);if(!el)continue;
      const wrap=el.closest('.swiper-slide')||el,s=plan[i];
      wrap.style.display=s?'':'none';if(!s)continue;
      el.querySelector('.sectionNameTxt')?.replaceChildren(document.createTextNode(s.subject));
      el.disabled=true;el.classList.toggle('selectedsubject',i===active);
      el.title=s.closed?'Section completed · locked':i===active?'Current section':'Opens after previous section';
      el.style.opacity=i===active?'1':s.closed?'.55':'.78';
    }
    setText('#viewSection b, .sectionName, .subject_name, .viewSection b',sectionInfo().subject);
    if($('rightSectionDiv2')){const h=$('rightSectionDiv2').querySelector('.header b');if(h)h.textContent=sectionInfo().subject;}
    if($('q-timer'))$('q-timer').style.display='none';
  }
  function paletteClass(st){return ({active:'not_answered',answered:'answered','answered-marked':'review_answered','not-answered':'not_answered',marked:'review','not-visited':'not_visited'})[st]||'not_visited'}
  function updatePalette(){
    const panel=$('numberpanelQues');if(!panel)return;
    const section=sectionInfo(),stStart=Number(section.start||0),stEnd=stStart+Number(section.count||state.total);
    const signature=stStart+'|'+stEnd+'|'+state.current_index+'|'+(state.statuses||[]).join(',');
    if(signature===paletteStamp)return;
    paletteStamp=signature;
    panel.replaceChildren();
    (state.statuses||[]).forEach((st,i)=>{
      if(i<stStart||i>=stEnd)return;
      const div=create('div');div.id='qtd'+i;
      const local=i-stStart+1;
      const el=create('span','tipIcon numpan auditlog '+paletteClass(st),local);el.setAttribute('role','button');el.setAttribute('tabindex','0');el.setAttribute('aria-label','Go to '+section.subject+' question '+local+': '+st);
      el.id=String(i);el.classList.add(String(i));
      el.title='Go to '+section.subject+' question '+local+(i===state.current_index?' (current)':'');
      if(i===state.current_index)el.setAttribute('aria-current','true');
      el.addEventListener('click',()=>navigateTo(i));el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();navigateTo(i)}});
      div.append(el);panel.append(div);
    });
    const s={answered:0,notanswered:0,notvisited:0,marked:0,markedanswered:0};
    for(const st of (state.statuses||[]).slice(stStart,stEnd)){if(st==='answered')s.answered++;else if(st==='not-answered')s.notanswered++;else if(st==='marked')s.marked++;else if(st==='answered-marked')s.markedanswered++;else s.notvisited++}
    setText('.answeredCount',s.answered);setText('.notAnsweredCount',s.notanswered);setText('.notVisitedCount',s.notvisited);setText('.markedCount',s.marked);setText('.markedAnsweredCount',s.markedanswered);
  }
  function navigateTo(index){
    const sec=sectionInfo();
    if(!state||state.status!=='active'||!Number.isInteger(index)||
       index<sec.start||index>=sec.start+sec.count)return;
    if(busy||recoveringActions)return;
    if(index===state.current_index)return;
    mutationEpoch++;
    // A palette jump intentionally does NOT save an unsaved radio choice.
    // Cached content appears immediately, even if earlier writes are in flight.
    previewTransition(index,null,'palette');
    queueMutation('palette',()=>DrillAPI.navigate(attemptId,index));
  }
  function makeAnswerOption(value,i){
    const label=create('label','optionLabel');label.setAttribute('for','drill-choice-'+(i+1));
    const radioWrap=create('span','opt-radio-wrap');
    const input=create('input','answer MCQanswer radioBtnClass');input.type='radio';input.name='drill_option';input.id='drill-choice-'+(i+1);input.value=i+1;input.checked=Number(state.choice)===i+1;
    input.addEventListener('change',()=>{lastChoice=i+1});radioWrap.append(input);
    const textParent=create('span','labelForOptText');const prefix=create('span','opt-prefix',(i+1)+'.');
    const textWrap=create('span','opt-text-wrap');const text=create('span','opt-text',value);
    const optionHtml=state?.question?.options_html?.[i];if(optionHtml&&window.MockRich)MockRich.set(text,optionHtml);
    textWrap.append(text);textParent.append(prefix,textWrap);
    label.append(radioWrap,textParent);return label;
  }
  function render(){
    if(!state)return;
    if(state.status==='completed'){location.replace('mock-result.html?attempt='+encodeURIComponent(attemptId));return}
    const host=$('quesAnsContent');if(!host)return;
    const q=state.question||{};
    const hdr=$('divHeader_id');if(hdr){
      hdr.replaceChildren();
      const b=create('b',null,'Question No. '+(state.current_index-sectionInfo().start+1));
      const qt=create('span','drill-question-time');qt.id='drill-question-time';
      qt.setAttribute('role','timer');qt.setAttribute('aria-label','Time spent on current question');
      hdr.append(b);
      hdr.append(qt);
    }
    setQuestionClock();
    host.replaceChildren();
    const question=create('div','textHighlighter drill-text-question',q.question_text||q.text||'Question unavailable.');
    if(q.question_html&&window.MockRich)MockRich.set(question,q.question_html);
    question.style.cssText='width:98%;margin-left:5px;font-family:Arial,verdana,helvetica,sans-serif;padding-bottom:10px;padding-top:10px';
    host.append(question);
    const imgData=q.question_image_data||'';
    if(/^data:image\/(png|jpeg|webp|gif);base64,/.test(imgData)){
      const image=create('img','drill-question-image');image.src=imgData;image.alt='Question image';host.append(image);
      image.addEventListener('click',()=>{const modal=$('modal-image-lightbox');const zoom=$('lightbox-img');if(modal&&zoom){zoom.src=imgData;showModal('image-lightbox')}});
    }
    const choices=create('div','removeAria');choices.style.cssText='width:100%;font-family:Arial,verdana,helvetica,sans-serif;margin-top:5px';choices.setAttribute('role','radiogroup');
    const wrap=create('div');for(let i=0;i<(q.options||[]).length;i++)wrap.append(makeAnswerOption(q.options[i],i));choices.append(wrap);host.append(choices);
    if(window.MockCBTLayout)MockCBTLayout.apply(host,q.shared_passage_html||'');
    lastChoice=state.choice??null;
    updateSectionChrome();updatePalette();
    const title=$('exam_name_h1');if(title)title.textContent='BANKING MOCK TEST';
  }
  function choice(){return Number(document.querySelector('input[name="drill_option"]:checked')?.value)||null}
  function saveChoice(value,mark=false){
    if(!state||state.status!=='active'||busy||recoveringActions)return actionTail;
    const idx=state.current_index;
    lastChoice=value;mutationEpoch++;
    // Reflect Clear Response locally without waiting for the round trip.
    savedChoices.set(idx,value);
    const statuses=[...(state.statuses||[])];
    statuses[idx]=mark?(value?'answered-marked':'marked'):(value?'answered':'not-answered');
    state={...state,choice:value,statuses};
    updatePalette();
    return queueMutation('clear-response',()=>DrillAPI.answer(attemptId,idx,value,mark));
  }
  function advance(mark){
    if(!state||state.status!=='active'||busy||recoveringActions)return;
    mutationEpoch++;
    const idx=state.current_index,chosen=choice()??lastChoice;
    const target=Math.min(idx+1,state.total-1);
    // Never disable Save & Next while an earlier question is saving. Queue
    // the exact index and selected option for every click in order.
    if(target!==idx)previewTransition(target,{choice:chosen,mark},mark?'review-next':'save-next');
    return queueMutation(mark?'review-next':'save-next',()=>
      DrillAPI.saveNext(attemptId,idx,chosen,mark));
  }
  async function refresh(force=false){
    if((refreshing&&!force)||!attemptId||(!force&&(busy||pendingActions||recoveringActions||savePending)))return;
    refreshing=true;const epoch=mutationEpoch;
    try{
      const snap=await DrillAPI.current(attemptId);
      if(force){recordActionSnapshot(snap);render();tick();}
      else if(!busy&&!savePending&&epoch===mutationEpoch){
        if(state&&snap.status==='active'&&state.section_index!==snap.section_index)warn('Next section: '+(snap.active_section?.subject||'Mock Test')+' · previous section locked.');
        acceptBackground(snap,epoch);
      }
    }
    catch(e){warn(e)}finally{refreshing=false}
  }
  function tick(){
    if(!started||!state||state.status!=='active')return;
    const deadline=sectionInfo().deadline_at||state.overall_deadline_at;
    const deadlineMs=Date.parse(deadline);
    const serverNowMs=Date.parse(state.server_now);
    const perfNow=performance.now();
    // The server's deadline (not setInterval ticks) controls this timer.
    // Maintain one monotonic anchor per section, reducing it when the VM
    // supplies a later observation, but never granting extra time because
    // an older or delayed response arrived after a newer one.
    const sectionKey=String(attemptId)+'|'+String(state.section_index??'legacy')+'|'+String(deadline);
    // Anchor once to the server time observation, then advance using the
    // monotonic performance clock (not setInterval invocations or Date.now).
    // A bounded RTT midpoint estimate reduces the normal network transit lag.
    const receivedPerf=Number.isFinite(Number(state.__mockPerfReceived))
      ?Number(state.__mockPerfReceived):perfNow;
    const halfRtt=Math.min(1500,Math.max(0,Number(state.__mockRttMs)||0)/2);
    const observedDeadline=receivedPerf+(deadlineMs-serverNowMs)-halfRtt;
    if(Number.isFinite(observedDeadline)){
      if(!mainClockAnchor||mainClockAnchor.key!==sectionKey){
        mainClockAnchor={key:sectionKey,deadlinePerf:observedDeadline};
      }else{
        // Later server observations may shorten the display, never extend it.
        mainClockAnchor.deadlinePerf=Math.min(mainClockAnchor.deadlinePerf,observedDeadline);
      }
    }
    const overall=Number.isFinite(mainClockAnchor?.deadlinePerf)
      ?Math.max(0,Math.ceil((mainClockAnchor.deadlinePerf-perfNow)/1000)):0;
    const left=overall;
    const min=String(Math.floor(left/60)).padStart(2,'0');const sec=String(left%60).padStart(2,'0');
    setText('#timeInMins',min+':'+sec);
    if($('m01_hrs'))$('m01_hrs').textContent='00';if($('min_val'))$('min_val').textContent=min;if($('sec01_val'))$('sec01_val').textContent=sec;
    if(overall===0&&perfNow>nextExpiryRefresh){nextExpiryRefresh=perfNow+2000;refresh()}
    const el=$('showTime');if(el)el.title='Remaining time for '+sectionInfo().subject+': '+overall+' seconds';
    drawQuestionClock();
  }
  function activate(){
    if(!started)configureExam();
    showScreen('exam');render();tick();preloadQuestions();
    // A newly opened/resumed tab starts a fresh foreground observation. Do not
    // assign dormant time from an abandoned device to this question.
    const initialEpoch=mutationEpoch;
    DrillAPI.heartbeat(attemptId,true,!newAttempt).then(snap=>{
      newAttempt=false;acceptBackground(snap,initialEpoch);
    }).catch(()=>{});
    if(!window._bdTick)window._bdTick=setInterval(tick,500);
    if(!window._bdRefresh)window._bdRefresh=setInterval(()=>{if(!busy&&!pendingActions&&!savePending)refresh()},12000);
    if(!window._bdHeart)window._bdHeart=setInterval(()=>{
      if(!busy&&!pendingActions&&!savePending&&document.visibilityState==='visible'&&state?.status==='active'){
        const epoch=mutationEpoch;
        DrillAPI.heartbeat(attemptId,true).then(snap=>{acceptBackground(snap,epoch)}).catch(()=>{});
      }
    },8000);
  }
  document.addEventListener('visibilitychange',()=>{
    if(!started||!attemptId||state?.status!=='active')return;
    if(document.visibilityState==='hidden'){
      questionClock.base += questionClock.running?Math.max(0,(performance.now()-questionClock.at)/1000):0;
      questionClock.at=performance.now();questionClock.running=false;
      DrillAPI.heartbeat(attemptId,false).catch(()=>{});
    }else{
      questionClock.running=false;
      const epoch=mutationEpoch;
      DrillAPI.heartbeat(attemptId,true,true).then(snap=>{acceptBackground(snap,epoch)})
        .catch(()=>refresh());
    }
  });
  window.addEventListener('beforeunload',e=>{
    if(pendingActions>0&&state?.status==='active'){
      e.preventDefault();e.returnValue='';
    }
  });
  if(params.get('mode')==='analyse') return; // handled by read-only original-UI analyse adapter
  document.addEventListener('DOMContentLoaded',async()=>{
    if(!DrillAPI.auth()){location.replace('index.html?unlock=1');return}
    if(params.get('prepare')==='1'){prepareIntro();return}
    if(!attemptId){location.replace('mock-tests.html');return}
    try{state=await DrillAPI.current(attemptId);rememberQuestion(state);offset=Date.parse(state.server_now)-Date.now();prepareResume()}
    catch(e){showScreen('instructions');const el=$('instructions-body');if(el)el.textContent='Could not load your secure mock test: '+e.message+' . Return to your practice hub and sign in again.';warn(e)}
  });
})();
