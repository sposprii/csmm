'use strict';
const asset='assets/fix68/';
const data=window.FIX68;
const mediaPath=(item,path)=> (item.base||asset)+path;
const filters=[...document.querySelectorAll('.filter')], cards=[...document.querySelectorAll('.change')], modes=[...document.querySelectorAll('.mode')];
const count=document.querySelector('.filter-result');
function applyFilter(value){
  filters.forEach(btn=>{const on=btn.dataset.filter===value;btn.classList.toggle('active',on);btn.setAttribute('aria-pressed',String(on))});
  let visible=0;cards.forEach(card=>{card.hidden=value!=='all'&&card.dataset.status!==value;if(!card.hidden)visible++});
  modes.forEach(mode=>{const n=[...mode.querySelectorAll('.change')].filter(c=>!c.hidden).length;mode.hidden=n===0;mode.classList.toggle('single',n===1)});
  count.textContent=value==='all'?'Показаны все направления':`Показано блоков: ${visible}`;
}
filters.forEach(b=>b.addEventListener('click',()=>applyFilter(b.dataset.filter)));
document.querySelectorAll('.topbar nav a,.hero-links a,.release-tile').forEach(a=>a.addEventListener('click',()=>applyFilter('all')));
applyFilter('all');
const dialog=document.querySelector('#showcase-dialog'), big=document.querySelector('#gallery-image'), video=document.querySelector('#gallery-video'), title=document.querySelector('#gallery-title'), subtitle=document.querySelector('#gallery-subtitle'), caption=document.querySelector('#gallery-caption'), thumbList=document.querySelector('#gallery-thumbs'), nav=dialog.querySelector('.gallery-navigation'), prev=document.querySelector('#gallery-prev'), next=document.querySelector('#gallery-next'), galleryCount=document.querySelector('#gallery-count');
let gallery=[], current=0, focusReturn=null;
function stopVideo(){video.pause();video.removeAttribute('src');video.load();video.hidden=true;}
function showGalleryIndex(i){
 if(!gallery.length)return;current=(i+gallery.length)%gallery.length;const item=gallery[current];stopVideo();
 title.textContent=item.title||'';caption.textContent=item.caption||'';galleryCount.textContent=`${current+1} / ${gallery.length}`;
 if(item.video){big.hidden=true;video.hidden=false;video.poster=mediaPath(item,item.path);video.src=mediaPath(item,item.video);video.load();}
 else {video.hidden=true;big.hidden=false;big.src=mediaPath(item,item.path);big.alt=item.caption||item.title||'';}
 [...thumbList.children].forEach((b,k)=>{b.classList.toggle('selected',k===current);b.setAttribute('aria-pressed',String(k===current))});
}
function openGallery(name,items,index=0,sub=''){
 focusReturn=document.activeElement;gallery=items;subtitle.textContent=sub;thumbList.replaceChildren();nav.hidden=items.length<2;thumbList.hidden=items.length<2;
 items.forEach((item,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',item.caption||item.title||`Кадр ${i+1}`);const im=document.createElement('img');im.src=mediaPath(item,item.path);im.alt='';b.append(im);const label=document.createElement('span');label.textContent=item.caption||item.title||`Кадр ${i+1}`;b.append(label);b.addEventListener('click',()=>showGalleryIndex(i));thumbList.append(b)});
 showGalleryIndex(index);if(!dialog.open)dialog.showModal();dialog.querySelector('.gallery-close').focus();
}
dialog.querySelector('.gallery-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',()=>{stopVideo();big.removeAttribute('src');if(focusReturn instanceof HTMLElement)focusReturn.focus({preventScroll:true});});
prev.addEventListener('click',()=>showGalleryIndex(current-1));next.addEventListener('click',()=>showGalleryIndex(current+1));dialog.addEventListener('keydown',e=>{if(gallery.length<2||e.target===video)return;if(e.key==='ArrowLeft'){e.preventDefault();showGalleryIndex(current-1)}else if(e.key==='ArrowRight'){e.preventDefault();showGalleryIndex(current+1)}});
// Independent, pointer-captured comparison areas. Keyboard fallback is the visible native range.
const comparisons=new Map([...data.comparisons,...(window.FIX69?.comparisons||[])].map(p=>[p.id,p]));
function initializeComparator(root){
 const stage=root.querySelector('.visual-stage'),range=root.querySelector('.visual-range'),beforeImage=root.querySelector('.visual-before'),afterImage=root.querySelector('.visual-after'),groupButtons=[...root.querySelectorAll('[data-group]')],shotButtons=[...root.querySelectorAll('[data-pair]')], scenes=shotButtons.map(b=>comparisons.get(b.dataset.pair));
 let scene=null, pointer=null;
 const release=root.dataset.release||"Fix68";
 function setSplit(value){const n=Math.max(0,Math.min(100,Math.round(Number(value))));range.value=String(n);stage.style.setProperty('--split',n+'%');stage.dataset.end=n===100?'before':n===0?'after':'split';range.setAttribute('aria-valuetext',`Старая версия: ${n}%, ${release}: ${100-n}%`);root.querySelectorAll('[data-split]').forEach(b=>{const active=Number(b.dataset.split)===n;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));})}
 function select(id){const nextScene=scenes.find(s=>s.id===id);if(!nextScene)return;scene=nextScene;beforeImage.src=mediaPath(scene,scene.before);afterImage.src=mediaPath(scene,scene.after);beforeImage.alt=scene.title+' — до обновления';afterImage.alt=scene.title+' — '+release;root.querySelector('.visual-title').textContent=scene.title;root.querySelector('.pair-index').textContent=`${scenes.indexOf(scene)+1} / ${scenes.length}`;root.querySelector('.comparison-note').textContent=scene.note|| (scene.aligned?'Одинаковые координаты камеры, направление взгляда и поле зрения. Слева — прежняя версия, справа — Fix68.':'Разные помещения, сопоставленные по назначению. У нового сборного пункта нет прямого аналога на старой карте.');groupButtons.forEach(b=>{const on=b.dataset.group===scene.group;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on))});shotButtons.forEach(b=>{const on=b.dataset.pair===scene.id;b.hidden=comparisons.get(b.dataset.pair).group!==scene.group;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on))});setSplit(50)}
 function moveAt(x){const r=stage.getBoundingClientRect();if(r.width>0)setSplit((x-r.left)/r.width*100)}
 stage.addEventListener('pointerdown',e=>{if(pointer!==null||e.button!==0)return;e.preventDefault();pointer=e.pointerId;stage.setPointerCapture(pointer);stage.classList.add('dragging');moveAt(e.clientX)});stage.addEventListener('pointermove',e=>{if(e.pointerId===pointer)moveAt(e.clientX)});
 function finish(e){if(pointer!==e.pointerId)return;pointer=null;stage.classList.remove('dragging');if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId)}
 stage.addEventListener('pointerup',e=>{if(e.pointerId===pointer)moveAt(e.clientX);finish(e)});stage.addEventListener('pointercancel',finish);stage.addEventListener('lostpointercapture',finish);
 range.addEventListener('input',()=>setSplit(range.value));root.querySelectorAll('[data-split]').forEach(b=>b.addEventListener('click',()=>setSplit(b.dataset.split)));groupButtons.forEach(b=>b.addEventListener('click',()=>select(scenes.find(s=>s.group===b.dataset.group).id)));shotButtons.forEach(b=>b.addEventListener('click',()=>select(b.dataset.pair)));root.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>select(scenes[(scenes.indexOf(scene)+Number(b.dataset.step)+scenes.length)%scenes.length].id)));root.querySelector('.compare-enlarge').addEventListener('click',()=>openGallery(scene.title,[{base:scene.base,path:scene.before,title:scene.title,caption:scene.date?'До: '+scene.date:'До обновления'},{base:scene.base,path:scene.after,title:scene.title,caption:release}],0,scene.note||(scene.aligned?'Совпадающий ракурс':'Сравнение по назначению')));
 select(root.dataset.default);
}
document.querySelectorAll('.showcase-comparison').forEach(initializeComparator);
const query=document.querySelector('#model-query'),tiles=[...document.querySelectorAll('.model-tile')];
const normalize=v=>v.trim().toLocaleLowerCase('ru').replaceAll('ё','е');
function filterModels(){const q=normalize(query.value);let n=0,p=0;tiles.forEach(t=>{const match=normalize(t.dataset.search).includes(q);t.hidden=!match;if(match){n++;p+=t.querySelectorAll('li').length;}});document.querySelector('#model-result').textContent=q?`Найдено моделей: ${n} · профессий у этих моделей: ${p}`:'28 моделей · 133 профессии';document.querySelector('#model-empty').hidden=n!==0;}
query.addEventListener('input',filterModels);
const views={front:'Спереди',back:'Сзади',angle:'Под углом',seated:'За столом',cards:'Карты от первого лица',gesture:'Жест'};
document.querySelectorAll('[data-character]').forEach(b=>b.addEventListener('click',()=>{const c=data.characters.find(x=>x.number===b.dataset.character);if(c)openGallery(c.name,Object.entries(views).map(([k,label])=>({path:c.images[k],title:c.name,caption:label})),0,c.professions.join(' · '))}));
document.querySelectorAll('[data-arena]').forEach(b=>b.addEventListener('click',()=>{const g=data.minigames.find(x=>x.number===b.dataset.arena);if(g)openGallery(g.name,g.images.map(x=>({path:x.path,title:g.name,caption:x.title})),Number(b.dataset.view||0),g.note)}));
document.querySelectorAll('[data-mechanic]').forEach(b=>b.addEventListener('click',()=>{const a=data.mechanics.find(x=>x.id===b.dataset.mechanic);if(a)openGallery(a.title,[{path:a.image,video:a.video,title:a.title,caption:'Запись из игры · без звука'}],0,`${a.duration} с`)}));
