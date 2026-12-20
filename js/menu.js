const $ = s=>document.querySelector(s);
const shapes = {
 star:'M12 0l2 9 8-3-7 6 7 6-8-3-2 9-2-9-8 3 7-6-7-6 8 3z',
 play:'M6 4l13 8-13 8z',
 gear:'M10 2h4l1 3 3 1 3-.4 2 4-2.5 2.4 2.5 2.4-2 4-3-.4-3 1-1 3h-4l-1-3-3-1-3 .4-2-4L3.5 12 1 9.6l2-4 3 .4 3-1z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 sound:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6',
 signal:'M3 5h18v14H3z M3 6l9 7 9-7',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l7 7',
 bolt:'M14 1L4 14h7l-1 9 10-13h-7z',
 gym:'M2 9v6m3-9v12m3-13v14m8-14v14m3-13v12m3-9v6M8 12h8',
 mountain:'M1 20L10 4l9 16z M14 11l3-4 6 13h-5 M6 11l4 2 3-3',
 gift:'M2 8h20v5H2z M4 13v8h16v-8M12 8v13M12 8C1 8 6-4 12 8c6-12 11 0 0 0',
 lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3'
};
function icon(name){
 return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${['star','play'].includes(name)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${shapes[name]}"/></svg>`;
}
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
const modal=$('dialog'), panel=$('#panel');
const statusOf=i=>i<player.completed.length?'Complete':i===player.completed.length?'Available':'Locked';
function render(){
 for(const button of [$('#audio'),$('#volume')]){
   button.innerHTML=icon(player.muted?'mute':'sound');
   button.ariaLabel=button.title=player.muted?'Enable sound':'Mute sound';
 }
 $('#count').textContent=player.completed.length+' / '+campaign.length;
 $('#path').innerHTML=campaign.map(([name,id],i)=>`
 <button data-go="${i}" class="${statusOf(i)}" aria-label="${name}, ${statusOf(i)}">
 <span>${icon(id)}</span><strong>${statusOf(i)==='Locked'?icon('lock'):''}${name}</strong></button>`).join('');
 $('output').textContent=persistent?'':'Storage unavailable · Session only';
 if(player.completed.length){
   $('.hero p').textContent='Agent '+(player.name||'01')+', your next mission awaits.';
   if(player.completed.length===6)$('.hero p').textContent='Agent '+(player.name||'01')+' · All six missions complete.';
   const next=campaign[Math.min(player.completed.length,5)];
   $('.hero button').dataset.go=String(campaign.indexOf(next));
   $('.hero button').innerHTML=icon(next[1])+' '+next[0]+' <span>›</span>';
 }
}
const action=(go,label)=>`<button class="row" data-go="${go}">${label}</button>`;
function escapeText(value){
 const node=document.createElement('span');
 node.textContent=value;
 return node.innerHTML;
}
function show(page){
 if(page==='5'&&player.completed.includes('mountain')){modal.close();treasure.start();return;}
 if(page==='4'&&player.completed.includes('gym')){modal.close();wilderness.start();return;}
 if(page==='3'&&player.completed.includes('bolt')){modal.close();training.start();return;}
 if(page==='2'&&player.completed.includes('search')){modal.close();tournament.start();return;}
 if(page==='1' && player.completed.length){modal.close();investigation.start();return;}
 if(page==='home'){modal.close();return;}
 if(['brief','0','replay'].includes(page)){
   modal.close();
   opening.start(page==='replay'?'intro':'file');
   return;
 }
 const list=items=>items.length?items.map(escapeText).join(' · '):'None yet';
 const inventory=player.inventory.map(item=>item==='Cipher Wheel'?action('wheel','Cipher Wheel →'):item==='Trail Coordinates'?action('trail','Trail Coordinates →'):item==='Training Cadence'?action('cadence','Training Cadence →'):item==='Arena Pass'?action('pass','Arena Pass →'):item==='Delivery Manifest'?action('manifest','Delivery Manifest →'):escapeText(item)).join(' ')||'None yet';
 const pages={
 wheel:['Cipher Wheel','<img width="100%" src="assets/wilderness/wheel.svg" alt="Brass cipher rings and engraved snowflake">'+action('profile','← Profile')],
 trail:['Trail Coordinates','<img width="100%" src="assets/training/trail.svg" alt="Expedition access authorised. Sector 05 — The Wilderness.">'+action('profile','← Profile')],
 cadence:['Training Cadence','<img width="100%" src="assets/tournament/cadence.svg" alt="Physical Conditioning Protocol. Power. Precision. Discipline. Access authorised for Mission 04.">'+action('profile','← Profile')],
 pass:['Arena Pass','<img width="100%" src="assets/investigation/pass.svg" alt="The Frost Arena. Winter Combat Tournament. Admission: one challenger. Access level: verified.">'+action('profile','← Profile')],
 missions:['Missions',campaign.map(([name],i)=>action(i,`0${i+1} &nbsp; ${name}<em>${statusOf(i)}</em>`)).join('')],
 profile:['Player profile',`<small>Agent ${escapeText(player.name||'01')} / ${player.xp} XP</small><h3>Completed missions</h3>${list(campaign.slice(0,player.completed.length).map(m=>m[0]))}<h3>Achievements</h3>${list(player.achievements)}<h3>Inventory</h3>${inventory}`],
 manifest:['Delivery Manifest',`<small>NS–01 / Restricted</small><p>Issued to Agent ${escapeText(player.name)} on December 25.</p><p>Contents: Christmas presents<br>Destination: <mark>Classified</mark></p>${action('profile','← Profile')}`],
 settings:['Settings',action('sound','Master sound <em>'+(player.muted?'Off':'On')+'</em>')+sound.settings()+action('replay','Replay Opening Cinematic')+action('reset','Reset game')],
 reset:['Reset game?',`<p>Erase your identity, mission progress, XP, achievements and inventory on this browser? Your sound preference will stay.</p>${action('settings','Cancel')}${action('erase','Erase progress')}`]
 };
 const n=Number(page);
 const [title,body]=pages[page]||[campaign[n][0],`<small>Mission 0${n+1} · ${statusOf(n)}</small><p>${campaign[n][2]}</p><p>${statusOf(n)==='Locked'?'Complete '+campaign[n-1][0]+' to unlock.':'Unlocked · Preview only. This mission is still in development.'}</p>${action('missions','← All missions')}`];
 panel.innerHTML=`<h2 tabindex="-1" id="heading">${title}</h2>${body}`;
 if(!modal.open)modal.showModal();
 $('#heading').focus();
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button');
 if(!button||e.composedPath().some(node=>['opening','case','arena','training','wild','hunt'].includes(node.id)))return;
 let page=button.dataset.go;
 if(button.id==='audio'||page==='sound'){
   player.muted=!player.muted;save();render();page=modal.open?'settings':null;
 }
 if(page==='erase'){
   player={...fresh(),muted:player.muted};save();render();modal.close();
   opening.start('intro');return;
 }
 sound.activate();
 sound.play('tap');
 if(page)show(page);
});
render();
for(let i=0;i<75;i++){
 const dot=document.createElement('i');
 dot.style.cssText=`left:${Math.random()*100}%;animation-duration:${7+Math.random()*15}s;animation-delay:-${Math.random()*22}s;opacity:${Math.random()*.75}`;
 $('#snow').append(dot);
}
