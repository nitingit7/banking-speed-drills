/* Home-only account dropdown. Connected to existing private member login. */
(function(){'use strict';
 const $=id=>document.getElementById(id),root=$('account-menu');if(!root)return;
 const trigger=$('account-trigger'),panel=$('account-dropdown');
 function toggle(open){panel.hidden=!open;trigger.setAttribute('aria-expanded',String(open));}
 async function refresh(){
   const logged=!!DrillAPI.auth();root.hidden=!logged;
   document.body.classList.toggle('has-private-account',logged);
   if(!logged){toggle(false);return}
   $('account-menu-name').textContent=DrillAPI.auth().displayName||'Candidate';
   $('account-menu-email').textContent=DrillAPI.auth().email||'Loading email…';
   try{const me=await DrillAPI.account();if(!DrillAPI.auth())return;
     $('account-menu-name').textContent=me.name||'Candidate';
     $('account-menu-email').textContent=me.email||'Email unavailable';
   }catch(_){if(!DrillAPI.auth()?.email)$('account-menu-email').textContent='Email unavailable';}
 }
 trigger.onclick=()=>toggle(panel.hidden);
 document.addEventListener('click',e=>{if(!root.contains(e.target))toggle(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
 $('account-menu-signout').onclick=()=>{$('btn-unlock')?.click()};
 window.DrillAccountMenu={refresh};refresh();
})();
