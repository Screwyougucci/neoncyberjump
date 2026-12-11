(()=>{'use strict';
const CHAT='https://gc-hub-nah-53e3.vercel.app/api/chat';
const EVENTS='https://gc-hub-nah-53e3.vercel.app/api/events';
const titles={home:'Your space on the web.',browser:'A browser for your next stop.',games:'Your GC arcade.',chat:'Your community, in one place.'};
const $=id=>document.getElementById(id);
function show(view){
 document.querySelectorAll('.view').forEach(el=>el.classList.toggle('active',el.id==='view-'+view));
 document.querySelectorAll('.nav-item').forEach(el=>el.classList.toggle('active',el.dataset.view===view));
 const heading=$('page-title');if(heading)heading.textContent=titles[view]||titles.home;
 if(view==='chat')connectChat();
}
document.querySelectorAll('[data-view]').forEach(el=>el.addEventListener('click',()=>show(el.dataset.view)));
const loadingTips=["Hidden archive hint: try the Konami code."," TVA notice: glorious purpose awaits.","Trust no one. Especially triangles.","The cake is a lie. The secret archive is not.","Allons-y. Try a phrase from the Doctor.","Determination opens doors.","Some creepers are friendlier than others.","Press F to pay respects."];
function addLoadingEasterEggs(frame,status){
 if(!frame||!status)return;
 let index=0,timer=null;
 const start=()=>{status.textContent='Loading… '+loadingTips[index%loadingTips.length];timer=setInterval(()=>{index++;status.textContent='Loading… '+loadingTips[index%loadingTips.length];},2400);};
 const stop=()=>{if(timer)clearInterval(timer);timer=null;status.textContent='Loaded · hidden secrets are still waiting';};
 start();frame.addEventListener('load',stop,{once:true});
}
const browserFrame=$('browser-frame'),browserStatus=$('browser-status');
addLoadingEasterEggs(browserFrame,browserStatus);
const gamesFrame=$('games-frame'),gamesHints=$('games-loading-hints');
addLoadingEasterEggs(gamesFrame,gamesHints);
const name=$('chat-name'),input=$('chat-input'),log=$('chat-log'),chatStatus=$('chat-status'),count=$('char-count'),form=$('chat-form');
let eventSource=null,pollTimer=null,connecting=false,lastSignature='';
function savedName(){try{return localStorage.getItem('gc-name')||''}catch{return ''}}
function saveName(value){try{localStorage.setItem('gc-name',value)}catch{}}
if(name){name.value=savedName();name.addEventListener('change',()=>saveName(name.value.trim().slice(0,24)))}
if(input)input.addEventListener('input',()=>{if(count)count.textContent=input.value.length+' / 300'});
function renderMessages(payload){
 const items=Array.isArray(payload)?payload:(payload&&Array.isArray(payload.messages)?payload.messages:null);if(!items)return;
 const signature=JSON.stringify(items);if(signature===lastSignature)return;lastSignature=signature;
 log.replaceChildren();
 if(!items.length){const empty=document.createElement('div');empty.className='empty-chat';const icon=document.createElement('span');icon.textContent='◌';const h=document.createElement('h3');h.textContent='Welcome to GC Chat';const p=document.createElement('p');p.textContent='Messages will appear here.';empty.append(icon,h,p);log.append(empty);return}
 items.slice(-150).forEach(message=>{
  const card=document.createElement('article');card.className='message';
  const author=document.createElement('strong');author.textContent=String(message.name||message.username||'Guest');
  const body=document.createElement('p');body.textContent=String(message.text||message.message||'');
  card.append(author,body);log.append(card);
 });
 log.scrollTop=log.scrollHeight;
}
async function loadMessages(){
 try{const response=await fetch(CHAT,{cache:'no-store'});if(!response.ok)throw new Error('HTTP '+response.status);renderMessages(await response.json());if(chatStatus&&!eventSource)chatStatus.textContent='Connected · automatic refresh active';return true}
 catch(error){if(chatStatus&&!eventSource)chatStatus.textContent='Chat is temporarily unavailable · retrying';return false}
}
function connectChat(){
 if(connecting)return;connecting=true;loadMessages();
 if(!pollTimer)pollTimer=setInterval(loadMessages,4000);
 if(typeof EventSource==='undefined'){if(chatStatus)chatStatus.textContent='Live updates unavailable · automatic refresh active';return}
 try{
  eventSource=new EventSource(EVENTS);
  eventSource.onopen=()=>{if(chatStatus)chatStatus.textContent='Live updates connected';};
  eventSource.onmessage=event=>{try{const data=JSON.parse(event.data);if(Array.isArray(data)||data.messages)renderMessages(data);else loadMessages()}catch{loadMessages()}};
  eventSource.onerror=()=>{if(chatStatus)chatStatus.textContent='Live updates reconnecting · backup refresh is still running';};
 }catch{eventSource=null;if(chatStatus)chatStatus.textContent='Live updates unavailable · automatic refresh active'}
}
if(form)form.addEventListener('submit',async event=>{
 event.preventDefault();const message=input.value.trim(),author=(name.value.trim()||'Guest').slice(0,24);if(!message)return;
 saveName(author);const button=form.querySelector('button[type="submit"],button:not([type])');if(button)button.disabled=true;
 try{
  const response=await fetch(CHAT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:author,text:message.slice(0,300)})});
  if(!response.ok)throw new Error('HTTP '+response.status);
  input.value='';if(count)count.textContent='0 / 300';await loadMessages();
 }catch(error){if(chatStatus)chatStatus.textContent='Message not sent · please try again'}
 finally{if(button)button.disabled=false}
});
show('home');
})();