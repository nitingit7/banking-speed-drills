/* Only loaded in mock exam/result pages. The ordinary DrillAPI remains unchanged elsewhere. */
(function(){'use strict';
  if(!window.DrillAPI)throw Error('DrillAPI is required for the mock adapter');
  // Mock-only deadline: a stalled request must not leave palette/footer controls
  // permanently locked. After a timeout the controller refreshes the server state
  // rather than blindly replaying a potentially committed mutation.
  const req=async(route,method,body)=>{
    const auth=DrillAPI.auth();if(!auth?.token)throw Error('Sign in to your Banking Drill account again');
    const base=String(DrillAPI.base||'').replace(/\/+$/,'');
    if(!/^https:\/\//.test(base)&&!/^http:\/\/localhost(?::|\/|$)/.test(base))throw Error('Secure mock API configuration is missing');
    const controller=new AbortController();
    const requestStarted=performance.now();
    const timer=setTimeout(()=>controller.abort(),15000);
    try{
      const response=await fetch(base+'/api/bankdrills/'+route,{
        method:method||'GET',headers:{Accept:'application/json',Authorization:auth.token,...(method?{'Content-Type':'application/json'}:{})},
        body:method?JSON.stringify(body??{}):undefined,cache:'no-store',signal:controller.signal
      });
      const json=await response.json().catch(()=>({}));
      if(!response.ok){
        if(response.status===401)DrillAPI.signOut();
        throw Error(json.message||('Mock API returned '+response.status));
      }
      // Client-only timing metadata; never persisted or sent back to the VM.
      // Helps the display clocks compensate for network transit after a response.
      if(json&&typeof json==='object'){
        Object.defineProperty(json,'__mockPerfReceived',{value:performance.now(),configurable:true});
        Object.defineProperty(json,'__mockRttMs',{value:Math.max(0,performance.now()-requestStarted),configurable:true});
      }
      return json;
    }catch(err){
      if(err?.name==='AbortError')throw Error('The mock server did not respond within 15 seconds. Your answer may have been saved; reconnecting to check its status.');
      if(err instanceof TypeError)throw Error('Cannot reach the mock server. Check your connection.');
      throw err;
    }finally{clearTimeout(timer);}
  };
  const id=s=>encodeURIComponent(String(s||''));
  DrillAPI.mockTests=()=>req('mocks');
  DrillAPI.mockAttempts=()=>req('mock-attempts');
  DrillAPI.mockAttemptHistory=(testKey,page=1)=>req('mock-attempts/history?test_key='+id(testKey)+'&page='+encodeURIComponent(String(page)));
  DrillAPI.start=()=>{
    let p;try{p=JSON.parse(sessionStorage.getItem('bankdrills_mock_pending_start_v1')||'null')}catch(_){p=null}
    if(!p?.test_key)throw Error('No mock test is selected');
    return req('mocks/'+id(p.test_key)+'/start','POST',{});
  };
  DrillAPI.current=attempt=>req('mock-attempts/'+id(attempt));
  DrillAPI.answer=(attempt,index,choice,mark_for_review=false)=>req('mock-attempts/'+id(attempt)+'/answer','POST',{index,choice,mark_for_review});
  DrillAPI.navigate=(attempt,index)=>req('mock-attempts/'+id(attempt)+'/navigate','POST',{index});
  DrillAPI.advance=(attempt,index)=>req('mock-attempts/'+id(attempt)+'/advance','POST',{index});
  DrillAPI.saveNext=(attempt,index,choice,mark_for_review=false)=>req('mock-attempts/'+id(attempt)+'/save-next','POST',{index,choice,mark_for_review});
  DrillAPI.mockQuestionCatalog=attempt=>req('mock-attempts/'+id(attempt)+'/question-catalog');
  DrillAPI.submit=attempt=>req('mock-attempts/'+id(attempt)+'/submit','POST',{});
  DrillAPI.heartbeat=(attempt,visible=true,resuming=false)=>req('mock-attempts/'+id(attempt)+'/heartbeat','POST',{visible,resuming});
  DrillAPI.result=attempt=>req('mock-attempts/'+id(attempt)+'/result');
  DrillAPI.savedStatus=attempt=>req('mock-saved/status?attempt='+id(attempt));
  DrillAPI.saveQuestion=(attempt,index)=>req('mock-saved/save','POST',{attempt_id:attempt,index});
  DrillAPI.removeSavedQuestion=question_id=>req('mock-saved/remove','POST',{question_id});
})();
