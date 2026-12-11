(()=>{'use strict';
const $=id=>document.getElementById(id);
const cfg=window.GC_SUPABASE_URL,key=window.GC_SUPABASE_ANON_KEY;
const form=$('problem-form'),login=$('report-login'),feedback=$('problem-feedback');
$('problem-page').value=location.href;
if(!window.supabase||!cfg||!key){login.hidden=false;login.textContent='GC reporting is temporarily unavailable. Please try again later.';return;}
const db=window.supabase.createClient(cfg,key);
let currentUser=null;
async function init(){
 const {data,error}=await db.auth.getUser();
 if(error||!data.user){$('report-account').textContent='Not signed in';login.hidden=false;return;}
 currentUser=data.user;
 $('report-account').textContent='Signed in';
 form.hidden=false;
}
form.addEventListener('submit',async e=>{
 e.preventDefault();
 if(!currentUser)return;
 const btn=$('problem-submit');
 btn.disabled=true;feedback.textContent='Sending report…';
 const title=$('problem-title').value.trim(),details=$('problem-details').value.trim();
 if(title.length<4||details.length<10){feedback.textContent='Please add a title and a little more detail.';btn.disabled=false;return;}
 const {error}=await db.from('site_problem_reports').insert({
  reporter_id:currentUser.id,
  category:$('problem-category').value,
  title,details,
  page_url:$('problem-page').value.trim()||null,
  browser_info:navigator.userAgent.slice(0,500)
 });
 if(error){feedback.textContent='Could not send your report: '+error.message;}
 else{form.reset();$('problem-page').value=location.href;feedback.textContent='Report sent. Thank you for helping improve GC.';}
 btn.disabled=false;
});
init();
})();