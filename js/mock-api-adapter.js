/* Only loaded in mock exam/result pages. The ordinary DrillAPI remains unchanged elsewhere. */
(function(){'use strict';
  if(!window.DrillAPI)throw Error('DrillAPI is required for the mock adapter');
  const req=(route,method,body)=>DrillAPI.request('/api/bankdrills/'+route,method?{method,body}:{});
  const id=s=>encodeURIComponent(String(s||''));
  DrillAPI.mockTests=()=>req('mocks');
  DrillAPI.mockAttempts=()=>req('mock-attempts');
  DrillAPI.start=()=>{
    let p;try{p=JSON.parse(sessionStorage.getItem('bankdrills_mock_pending_start_v1')||'null')}catch(_){p=null}
    if(!p?.test_key)throw Error('No mock test is selected');
    return req('mocks/'+id(p.test_key)+'/start','POST',{});
  };
  DrillAPI.current=attempt=>req('mock-attempts/'+id(attempt));
  DrillAPI.answer=(attempt,index,choice,mark_for_review=false)=>req('mock-attempts/'+id(attempt)+'/answer','POST',{index,choice,mark_for_review});
  DrillAPI.navigate=(attempt,index)=>req('mock-attempts/'+id(attempt)+'/navigate','POST',{index});
  DrillAPI.advance=(attempt,index)=>req('mock-attempts/'+id(attempt)+'/advance','POST',{index});
  DrillAPI.submit=attempt=>req('mock-attempts/'+id(attempt)+'/submit','POST',{});
  DrillAPI.heartbeat=(attempt,visible=true,resuming=false)=>req('mock-attempts/'+id(attempt)+'/heartbeat','POST',{visible,resuming});
  DrillAPI.result=attempt=>req('mock-attempts/'+id(attempt)+'/result');
  DrillAPI.savedStatus=attempt=>req('mock-saved/status?attempt='+id(attempt));
  DrillAPI.saveQuestion=(attempt,index)=>req('mock-saved/save','POST',{attempt_id:attempt,index});
  DrillAPI.removeSavedQuestion=question_id=>req('mock-saved/remove','POST',{question_id});
})();
