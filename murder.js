'use strict';
(() => {
 const data=window.FIX69, base='assets/fix69/';
 const labels=['Ракурс 1','Ракурс 2','Ракурс 3','Ракурс 4','Настоящая улика','Фальшивая улика','С расстояния'];
 const item=(title,path,caption='',video)=>({base,title,path,caption,video});
 const player=document.querySelector('#murder-sound-player');
 const dialogVideo=document.querySelector('#gallery-video'), chapters=document.querySelector('#murder-video-chapters');
 const clearChapters=()=>{chapters.hidden=true;chapters.replaceChildren()};
 let active=null;
 const resetSound=()=>{if(active){active.setAttribute('aria-pressed','false');active.querySelector('.sound-play').textContent='▶';active=null;}};
 const stopSound=()=>{player.pause();resetSound();};
 const open=(name,items,index=0,sub='')=>{stopSound();clearChapters();openGallery(name,items,index,sub)};
 document.querySelectorAll('[data-murder-film]').forEach(b=>b.addEventListener('click',()=>{
   const [title,path,desc,duration,,marks]=data.films[Number(b.dataset.murderFilm)];
   open(title,[item(title,path.replace('.mp4','.webp'),desc,path)],0,Math.round(duration)+' с · A01 · 1080p · игровой звук');
   (marks||[]).forEach(([seconds,label])=>{const btn=document.createElement('button');btn.type='button';btn.className='step-button';btn.textContent=Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')+' · '+label;btn.onclick=()=>{if(dialogVideo.readyState){dialogVideo.currentTime=seconds;dialogVideo.play().catch(()=>{})}else{dialogVideo.addEventListener('loadedmetadata',()=>{dialogVideo.currentTime=seconds;dialogVideo.play().catch(()=>{})},{once:true});dialogVideo.load()}};chapters.append(btn)});
   chapters.hidden=!chapters.children.length;
 }));
 document.querySelectorAll('[data-murder-clue]').forEach(b=>b.addEventListener('click',()=>{
   const [name,paths]=data.clues[Number(b.dataset.murderClue)];
   open(name,paths.map((path,i)=>item(name,path,labels[i])),4,'Семь игровых кадров · Fix69');
 }));
 document.querySelectorAll('[data-murder-detail]').forEach(b=>b.addEventListener('click',()=>{
   const i=Number(b.dataset.murderDetail), start=i<7?0:7, end=i<7?7:14;
   open(i<7?'Антидоты':'Оружие',data.special.slice(start,end).map(([name,path])=>item(name,path,name)),i-start,'Игровые кадры · Fix69');
 }));
 document.querySelectorAll('[data-murder-sound]').forEach(b=>b.addEventListener('click',()=>{
   const same=active===b;
   stopSound(); if(same)return;
   const [title,path]=data.tracks[Number(b.dataset.murderSound)];
   active=b;b.setAttribute('aria-pressed','true');b.querySelector('.sound-play').textContent='■';
   player.src=base+path;
   player.play().catch(resetSound);
 }));
 player.addEventListener('ended',resetSound);
 player.addEventListener('error',resetSound);
 document.querySelector('#showcase-dialog').addEventListener('close',()=>{stopSound();clearChapters()});
 document.querySelectorAll('.filter').forEach(b=>b.addEventListener('click',stopSound));
})();

