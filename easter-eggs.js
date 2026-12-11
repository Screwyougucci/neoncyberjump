(()=>{'use strict';
if(document.getElementById('gc-egg-overlay'))return;
const entries={
'glorious purpose':['LOKI / TVA ARCHIVES','A variant has entered the timeline. The TVA has flagged this moment as unusually excellent.','LOKI • TVA • SACRED TIMELINE'],
'for all time always':['LOKI / TEMPORAL ANOMALY','Somewhere, a clock is ticking in a very suspicious way. You found the hidden timeline.','MISS MINUTES • TEMPAD • VARIANT'],
'mobius':['LOKI / PIE PROTOCOL','Agent Mobius has left a note: take a break, find a snack, and question the paperwork.','MOBIUS • JET SKI DREAMS • PIE'],
'miss minutes':['LOKI / TVA ASSISTANT','Miss Minutes says this page is operating within approved timeline parameters. Probably.','TVA • CLOCKWORK • VARIANT'],
'he who remains':['LOKI / END OF TIME','The Citadel is quiet. A branch just appeared. Your choice changed something.','CITADEL • BRANCH • MULTIVERSE'],
'trust no one':['GRAVITY FALLS / JOURNAL 3','A six-fingered author has been here. Check the margins. The weirdness is intentional.','MYSTERY SHACK • JOURNAL 3 • BILL'],
'bill cipher':['GRAVITY FALLS / AXOLOTL FILE','Reality is more flexible than it looks. A yellow triangle has been added to the watchlist.','WEIRDNESS • DREAM DEMON • PORTAL'],
'the cake is a lie':['PORTAL / TEST CHAMBER','A reminder from Aperture Science: the cake situation remains unresolved. Please continue testing.','APERTURE • GLaDOS • COMPANION CUBE'],
'still alive':['PORTAL / STATUS REPORT','All testing subjects are accounted for. The facility insists everything is fine.','APERTURE • TESTING • SCIENCE'],
'hello there':['STAR WARS / TRANSMISSION','A familiar greeting echoes through the galaxy. General Kenobi has entered the chat.','JEDI • HOLOCRON • HIGH GROUND'],
'execute order 66':['STAR WARS / CLASSIFIED','Transmission received. The archive has been sealed under Republic emergency protocol.','CLONE WARS • ARCHIVE • REPUBLIC'],
'bigger on the inside':['DOCTOR WHO / TARDIS SYSTEM','The inside dimensions do not match the outside. The desktop is bigger on the inside, too.','TARDIS • GALLIFREY • TIME LORD'],
'wibbly wobbly':['DOCTOR WHO / TIME VORTEX','Time is behaving normally. Which is to say, not normally at all.','TIME VORTEX • SONIC • GALLIFREY'],
'determination':['UNDERTALE / SAVE POINT','You are filled with determination. Your progress has been saved in the timeline of this browser.','SAVE POINT • DETERMINATION • THE UNDERGROUND'],
'but nobody came':['UNDERTALE / QUIET ROOM','The room is silent. Somewhere, a save point glows softly.','UNDERTALE • SAVE FILE • ECHO'],
'creeper':['MINECRAFT / BLOCK ALERT','A suspicious block-shaped presence has been detected nearby. Keep your inventory close.','OVERWORLD • REDSTONE • BOOM'],
'herobrine':['MINECRAFT / MYTH LOG','The sighting has been logged. The world generator denies everything.','FOG • WORLD SEED • UNKNOWN'],
'press f':['GAMING / RESPECT PROTOCOL','F. A moment of silence for the fallen save file.','GAMER • CHECKPOINT • RESPECT'],
'404':['INTERNET LORE / LOST PAGE','You found the page behind the page that was not found. It was here all along.','LOST MEDIA • OLD WEB • ARCHIVE'],
' konami':['ARCADE / CHEAT CODE','Up, up, down, down, left, right, left, right… the old codes still have power.','ARCADE • KONAMI • PLAYER 1']
};
const overlay=document.createElement('div');overlay.id='gc-egg-overlay';overlay.innerHTML='<section class="gc-egg-window" role="dialog" aria-modal="true" aria-labelledby="gc-egg-title"><button class="gc-egg-close" type="button" aria-label="Close">ESC ✕</button><div class="gc-egg-kicker">GC / hidden archive</div><h2 id="gc-egg-title">You found the backrooms.</h2><p>Some things are better found than explained. Enter a phrase, or try one of the clues.</p><input class="gc-egg-input" aria-label="Secret phrase" placeholder="try: glorious purpose" autocomplete="off"><div class="gc-egg-result" aria-live="polite">The archive is listening…</div><div class="gc-egg-tags"><span>LOKI</span><span>GRAVITY FALLS</span><span>PORTAL</span><span>STAR WARS</span><span>DOCTOR WHO</span><span>UNDERTALE</span><span>MINECRAFT</span></div></section>';
document.body.append(overlay);
const input=overlay.querySelector('input'),result=overlay.querySelector('.gc-egg-result'),close=()=>{overlay.classList.remove('open');};
const open=()=>{overlay.classList.add('open');input.value='';result.textContent='The archive is listening…';setTimeout(()=>input.focus(),30);};
overlay.querySelector('.gc-egg-close').addEventListener('click',close);
overlay.addEventListener('click',e=>{if(e.target===overlay)close();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
function lookup(raw){const key=raw.toLowerCase().trim().replace(/^\s+|\s+$/g,'');const entry=entries[key];if(entry){overlay.querySelector('.gc-egg-kicker').textContent=entry[0];overlay.querySelector('h2').textContent=key==='glorious purpose'?'A glorious purpose.':key==='trust no one'?'The mystery deepens.':'Secret unlocked.';result.textContent=entry[1];overlay.querySelector('.gc-egg-tags').innerHTML=entry[2].split(' • ').map(x=>'<span>'+x+'</span>').join('');document.querySelector('.brand-mark')?.classList.add('gc-egg-flash');return;}result.textContent=key?'No record found. Try a phrase from a show, game, or internet rabbit hole.':'Enter a secret phrase to search the archive.';}
input.addEventListener('keydown',e=>{if(e.key==='Enter')lookup(input.value);});
const trigger=document.createElement('button');trigger.id='gc-egg-trigger';trigger.type='button';trigger.title='Hidden archive';trigger.setAttribute('aria-label','Open hidden archive');trigger.textContent='?';trigger.addEventListener('click',open);document.body.append(trigger);
let brandClicks=0,brandTimer;document.querySelector('.brand')?.addEventListener('click',e=>{if(e.target.closest('[data-view]')){brandClicks++;clearTimeout(brandTimer);brandTimer=setTimeout(()=>brandClicks=0,1800);if(brandClicks>=7){e.preventDefault();brandClicks=0;open();}}});
let avatarClicks=0;document.querySelector('.avatar')?.addEventListener('click',()=>{avatarClicks++;if(avatarClicks>=5){avatarClicks=0;open();}});
let seq=[];const code=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];document.addEventListener('keydown',e=>{if(e.target.matches('input,textarea'))return;seq.push(e.key);seq=seq.slice(-code.length);if(seq.join('|')===code.join('|')){open();lookup(' konami'.trim());}});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.target.matches('input,textarea')){e.preventDefault();open();}});
})();
