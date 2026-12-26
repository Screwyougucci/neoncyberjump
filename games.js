(()=>{'use strict';
const SOURCE='https://hypackellite.github.io';
const LOCAL_SOURCE='http://127.0.0.1:8788';
const localHost=window.location.hostname==='localhost'||window.location.hostname==='127.0.0.1';
const root=document.getElementById('view-games');
if(!root)return;
const grid=document.getElementById('arcade-grid');
const search=document.getElementById('arcade-search');
const categories=document.getElementById('arcade-categories');
const resultCount=document.getElementById('arcade-count');
const resultLabel=document.getElementById('arcade-result-label');
const sort=document.getElementById('arcade-sort');
const dialog=document.getElementById('game-dialog');
const player=document.getElementById('game-player');
const title=document.getElementById('game-dialog-title');
const openLink=document.getElementById('game-open-original');
const randomButton=document.getElementById('arcade-random');
let games=[];
let activeCategory='All';
let favorites=new Set(JSON.parse(localStorage.getItem('gc-game-favorites')||'[]'));
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const assetUrl=(path,external)=>{if(!path)return '';if(/^https?:\/\//i.test(path))return path;const base=external?(localHost?LOCAL_SOURCE:SOURCE):(window.location.origin+'/');return new URL(path,base).href;};
function categoryFor(game){
 const text=(game.name+' '+(game.category||'')+' '+(game.tags||[]).join(' ')).toLowerCase();
 if(/2 player|2-player|two player|duo|fireboy|soccer random|boxing random|basket random/.test(text))return '2 Player';
 if(/racing|car|slope|road|traffic|subway|drive mad|rocket|rider|drift/.test(text))return 'Racing';
 if(/riddle|2048|block|snake|bloxorz|core ball|puzzle|cookie clicker|astray/.test(text))return 'Puzzle';
 if(/gun|shooter|quake|fnaf|combat|battle|madness|superhot|zombie|hominid|tanks|archer/.test(text))return 'Action';
 if(/fireboy|geometry dash|space waves|flappy|run 3|ovo|sword|adcap|clicker|funny/.test(text))return 'Arcade';
 return 'Arcade';
}
function visibleGames(){
 let list=games.filter(game=>{
  const query=search.value.trim().toLowerCase();
  const matchesQuery=!query||game.name.toLowerCase().includes(query)||(game.tags||[]).some(tag=>tag.toLowerCase().includes(query));
  const category=activeCategory==='All'||(activeCategory==='Favorites'?favorites.has(game.id):categoryFor(game)===activeCategory);
  return matchesQuery&&category;
 });
 if(sort.value==='az')list.sort((a,b)=>a.name.localeCompare(b.name));
 if(sort.value==='za')list.sort((a,b)=>b.name.localeCompare(a.name));
 if(sort.value==='favorites')list.sort((a,b)=>Number(favorites.has(b.id))-Number(favorites.has(a.id)));
 return list;
}
function render(){
 const list=visibleGames();
 resultCount.textContent=list.length+' GAMES';
 resultLabel.textContent='SHOWING '+list.length+' OF '+games.length;
 grid.replaceChildren();
 if(!list.length){grid.innerHTML='<div class="arcade-empty"><strong>No games found</strong>Try another title or category.</div>';return;}
 const fragment=document.createDocumentFragment();
 list.forEach(game=>{
  const category=categoryFor(game);
  const card=document.createElement('button');
  card.className='game-card';
  card.type='button';
  card.setAttribute('aria-label','Play '+game.name);
  const art=document.createElement('span');
  art.className='game-art';
  const img=document.createElement('img');
  img.loading='lazy';img.decoding='async';img.alt='';img.src=assetUrl(game.thumbnail,game.externalAsset);
  img.onerror=()=>{img.remove();art.classList.add('art-fallback');};
  const play=document.createElement('span');play.className='game-play';play.textContent='▶';
  const fav=document.createElement('button');
  fav.type='button';fav.className='game-favorite';fav.setAttribute('aria-label',favorites.has(game.id)?'Remove favorite':'Add favorite');fav.setAttribute('aria-pressed',String(favorites.has(game.id)));fav.textContent=favorites.has(game.id)?'★':'☆';
  fav.addEventListener('click',event=>{event.stopPropagation();if(favorites.has(game.id))favorites.delete(game.id);else favorites.add(game.id);localStorage.setItem('gc-game-favorites',JSON.stringify([...favorites]));render();});
  art.append(img,play,fav);
  const meta=document.createElement('span');meta.className='game-meta';
  const name=document.createElement('span');name.className='game-name';name.textContent=game.name;
  const pill=document.createElement('span');pill.className='game-category';pill.textContent=category;
  meta.append(name,pill);card.append(art,meta);
  card.addEventListener('click',()=>launch(game));
  fragment.append(card);
 });
 grid.append(fragment);
}
function launch(game){
 const url=assetUrl(game.path,game.externalAsset);
 title.textContent=game.name;
 openLink.href=url;
 player.src=url;
 if(typeof dialog.showModal==='function')dialog.showModal();
 else window.open(url,'_blank','noopener');
}
categories.addEventListener('click',event=>{
 const button=event.target.closest('[data-category]');
 if(!button)return;
 activeCategory=button.dataset.category;
 categories.querySelectorAll('.arcade-chip').forEach(chip=>chip.classList.toggle('active',chip===button));
 render();
});
search.addEventListener('input',render);
sort.addEventListener('change',render);
randomButton.addEventListener('click',()=>{
 const list=visibleGames();
 if(list.length)launch(list[Math.floor(Math.random()*list.length)]);
});
document.getElementById('game-dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{player.src='about:blank';});
fetch('games.json',{cache:'no-store'}).then(response=>{if(!response.ok)throw Error('HTTP '+response.status);return response.json();}).then(data=>{
 games=Array.isArray(data.games)?data.games:[];
 render();
}).catch(()=>{resultCount.textContent='CATALOG UNAVAILABLE';grid.innerHTML='<div class="arcade-empty"><strong>Games could not load</strong>Refresh the page and try again.</div>';});
})();