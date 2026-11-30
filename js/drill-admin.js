/* Read-only admin panel. Every count request is authorized again by PocketBase. */
(function(){'use strict';
  const $=id=>document.getElementById(id);
  const allowedSubjects=['Quantitative Aptitude','Reasoning Ability','English Language'];
  let topics=[],selected='all';
  function note(text,error){const n=$('admin-notice');n.textContent=text;n.classList.toggle('admin-error',!!error)}
  function group(subject){return topics.filter(t=>subject==='all'||t.subject===subject)}
  function draw(){
    const host=$('admin-subject-tabs');host.replaceChildren();
    const choices=[['all','All subjects'],...allowedSubjects.map(s=>[s,s])];
    for(const [value,label] of choices){const b=document.createElement('button');b.type='button';b.className='admin-tab'+(selected===value?' selected':'');b.setAttribute('aria-pressed',String(selected===value));b.textContent=label;b.onclick=()=>{selected=value;draw()};host.append(b)}
    const rows=$('admin-rows');rows.replaceChildren();
    const chosen=group(selected),total=chosen.reduce((sum,t)=>sum+Number(t.available||0),0);
    for(const t of chosen){const tr=document.createElement('tr');const name=document.createElement('td');name.textContent=t.title;
      const count=document.createElement('td');count.className='admin-number-col';count.textContent=Number(t.available||0).toLocaleString('en-IN');
      tr.append(name,count);rows.append(tr)}
    if(!chosen.length){const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=2;td.textContent='No enabled topics in this subject.';tr.append(td);rows.append(tr)}
    $('admin-filter-total').textContent=total.toLocaleString('en-IN');
  }
  async function load(){
    $('admin-refresh').disabled=true;note('Loading approved question counts…');
    try{
      const result=await DrillAPI.adminTopicCounts();
      topics=(result.topics||[]).filter(t=>allowedSubjects.includes(t.subject)).map(t=>({
        subject:String(t.subject),key:String(t.key),title:String(t.title),available:Math.max(0,Number(t.available)||0),position:Number(t.position)||0
      })).sort((a,b)=>allowedSubjects.indexOf(a.subject)-allowedSubjects.indexOf(b.subject)||a.position-b.position||a.title.localeCompare(b.title));
      const total=topics.reduce((sum,t)=>sum+t.available,0);
      $('admin-total-questions').textContent=total.toLocaleString('en-IN');$('admin-total-topics').textContent=String(topics.length);
      $('admin-content').hidden=false;draw();note('Counts are synced with PocketBase.');
    }catch(err){$('admin-content').hidden=true;note('Unable to load admin counts: '+err.message,true)}finally{$('admin-refresh').disabled=false}
  }
  $('btn-unlock').onclick=()=>{if(confirm('Sign out this device?')){DrillAPI.signOut();location.replace('index.html?unlock=1')}};
  if(!DrillAPI.auth()){
    note('Sign in with your admin member account to view this page.',true);
    return;
  }
  DrillAPI.adminStatus().then(access=>{
    if(access.is_admin!==true){note('Access denied. This account is not authorized for the Admin Panel.',true);return}
    $('admin-refresh').onclick=load;load();
  }).catch(err=>note('Could not verify admin access: '+err.message,true));
})();
