const tournament=(()=>{
 const root=$('#arena'),path='assets/tournament/',find=s=>root.querySelector(s);
 const fresh=()=>({entered:false,stage:'pass',tutorial:false,defeated:[],losses:0,assist:false,active:true,complete:false});
 const images={},loading=new Map();
 let run,game,view,input,observer,frame,previous,accumulator,paused,session=0,lastMode,finishDelay,earned=false;
 const agent=()=>escapeText(player.name||'01');
 const opponent=()=>Frost.rivals[run.defeated.length];
 const button=(id,label,style='')=>`<button data-arena="${id}" class="${style}">${label}</button>`;
 const main=(id,label)=>button(id,label,'cta');
 const key=(id,label,style='')=>`<button data-key="${id}" class="${style}">${label}</button>`;
 const title=(k,h)=>`<div class="over">${k}</div><h2>${h}</h2>`;
 const portrait=i=>`<div class="face" style="background-image:url(${path}faces.webp);background-position:${i%2*100}% ${Math.floor(i/2)*100}%"></div>`;
 const guide=`<div class="guide"><b>Move · A / D or ← →</b>Close the gap. A strike must reach its target.
 <b>Attack · J</b>Tap in rhythm, about half a second apart. Punch, kick, rising strike. Tap again as each strike lands.
 <b>Guard · K &nbsp; / &nbsp; Dodge · L</b>Hold Guard or tap Dodge just before impact. Attack during the gold counter window for extra reach and power.
 <b>Charge · I &nbsp; / &nbsp; Special · O</b>Hold to gather energy. Spend 50 to launch Frost Breaker. Meet a rival wave with yours for a clash.
 <b>Awaken · U</b>When prompted, hold for two seconds or use the one-tap option. Spend 75 on Aurora Breaker. Hold or tap Space in a clash.
 <b>Pause · Escape</b></div>`;
 function load(name){
   if(loading.has(name))return loading.get(name);
   const img=new Image();img.src=path+name+'.webp';
   const task=img.decode().then(()=>{if(loading.get(name)===task)images[name]=img;return true})
     .catch(()=>{if(loading.get(name)===task)loading.delete(name);return false});
   loading.set(name,task);return task;
 }
 function warm(){
   const i=run.defeated.length;
   if(run.stage==='pass'){load('gate');return}
   if(['gate','dispatch','title'].includes(run.stage))load('faces');
   if(['bracket','drill','versus','defeat','win'].includes(run.stage)&&i<3){
     load('agent');load(Frost.rivals[i].id);
   }
 }
 function cleanup(){
   cancelAnimationFrame(frame);observer?.disconnect();input?.dispose();
   game=view=input=observer=null;paused=false;
 }
 function top(fight=false){
   return `<div class="atop">${fight?button('pause','Ⅱ Pause'):button('exit','‹ Exit')}
    <span>${fight?game.training?'Training':'Round 0'+(game.round+1):'Northstar   /   03'}</span>
    ${button('mute',icon(player.muted?'mute':'sound'))}</div>`;
 }
 function muteLabel(){find('[data-arena=mute]').ariaLabel=player.muted?'Enable sound':'Mute sound'}
 function page(body){
   root.innerHTML=top()+`<div tabindex="-1" class="apage">${body}</div>`;
   muteLabel();root.scrollTop=0;find('.apage').focus({preventScroll:true});
 }
 function start(){
   if(!player.completed.includes('search'))return;
   earned=false;
   run=player.tournamentReplay??(player.tournament??=fresh());
   run.active=true;root.showModal();document.body.classList.add('in-arena');
   show(run.stage);
 }
 function exit(){
   session++;cleanup();run.active=false;save();
   root.close();root.replaceChildren();root.removeAttribute('style');
   loading.clear();for(const id in images)delete images[id];
   document.body.classList.remove('in-arena');sound.ambient('menu');render();$('.hero button').focus({preventScroll:true});
 }
 function bracket(){
   const rows=Frost.rivals.map((f,i)=>`<div class="rival ${i===run.defeated.length?'next':''}">${portrait(i+1)}<div><b>${f.name}</b>${f.role}</div><strong>${run.defeated.includes(f.id)?'✓':i===run.defeated.length?'Next':'0'+(i+1)}</strong></div>`).join('');
   return title('Winter Combat Tournament','The bracket')+rows+assist()+main('versus','Face '+opponent().name)+button('practice','Replay tutorial');
 }
 function assist(){
   return run.losses>=2||run.assist?button('assist','Assist Mode · '+(run.assist?'On':'Off'))+'<p>More time to defend, 25% less incoming damage, full rewards.</p>':'';
 }
 function screen(id){
   const f=opponent(),i=run.defeated.length;
   switch(id){
   case 'pass':return title('Restricted entrance','Arena Pass')+`<img src="assets/investigation/pass.svg" alt="Frost Arena admission for one challenger"><p>Agent ${agent()} · Issued by Victor Hale</p>`+main('gate','Authenticate pass');
   case 'gate':return `<div class="doors"><i></i><i></i></div>`+title('Access verified','The mountain gate')+main('dispatch','Enter the arena');
   case 'dispatch':return title('Encrypted transmission','The Architect')+`<p class="story">Agent ${agent()},\n\n${Frost.transmission}</p>`+main('title','Continue');
   case 'title':return title('Winter Combat Tournament','The Frost Arena')+'<p>THREE WARRIORS. ONE CHAMPION.</p>'+main('drill','Start interactive tutorial')+button('bracket','Skip tutorial')+guide;
   case 'bracket':return bracket();
   case 'versus':return portrait(i+1)+title(f.role,f.name)+`<p class="story">${f.intro}</p>`+main('fight','Fight');
   case 'defeat':return title('Defeat · '+f.name,'Strength is built through persistence.')+assist()+main('fight','Retry '+f.name)+`<details><summary>Review controls</summary>${guide}</details>`+button('exit','Mission control');
   case 'win':case 'ceremony':{
     const last=Frost.rivals[i-1];
     return portrait(i)+title(id==='win'?'Round won':'Tournament victory',last.name)+`<p class="story">${last.outro}</p>`+(i===3?main('award','Receive Training Cadence'):main('bracket','View bracket'));
   }
   case 'award':return title('Mission 03 complete','Champion of the Frost')+`<img class="cadence" src="${path}cadence.svg" alt="Physical Conditioning Protocol. Power. Precision. Discipline. Access authorised for Mission 04."><div class="reward">${earned?'+100 XP':'Rewards recorded'}<br>Inventory acquired: Training Cadence<br>New mission unlocked:<br>04 — The Training</div>`+main('exit','Mission control')+button('replay','Replay tournament')+button('practice','Replay tutorial');
   }
 }
 async function show(id){
   const token=++session;cleanup();run.stage=id;save();
   root.className='scene-'+id;sound.ambient(['win','ceremony','award'].includes(id)?'permission':'arena');
   if(id==='pass'){page(screen(id));warm();return}
   const required=['arena'];
   if(id==='gate')required.push('gate');
   if(!['gate','dispatch','award'].includes(id))required.push('faces');
   if(['fight','drill'].includes(id))required.push('agent',id==='drill'?'kael':opponent().id);
   if(required.some(n=>!images[n])){
     if(!root.firstChild)page(title('Northstar','The Frost Arena'));
     find('.apage')?.setAttribute('inert','');
     root.insertAdjacentHTML('beforeend','<div class="wait" role="status">Preparing arena…</div>');
     const ok=await Promise.all(required.map(load));
     if(token!==session)return;
     if(!ok.every(Boolean)){page(title('Artwork unavailable','Connection interrupted')+main(id,'Retry'));return}
   }
   root.style.setProperty('--stage','url("'+images.arena.src+'")');
   if(id==='gate'){run.entered=true;save();sound.play('gate')}
   if(id==='fight'||id==='drill'){battle(id==='drill');return}
   page(screen(id));warm();
 }
 function bars(id,name,max){
   return `<div id="${id}"><b>${name}</b><div class="hp"><i></i><span>${max} HP</span></div><div class="ki"><i></i><span>30</span></div></div>`;
 }
 function battle(training){
   game=new Frost.Duel(training?0:run.defeated.length,{training,assist:run.assist,emit:(id,x)=>{
     if(id==='mode')return;
     if(id==='hit')view.burst(x);
     sound.play(id,x);
   }});
   root.innerHTML=top(true)+`<div class="ring" tabindex="-1">
     <div class="duo">${bars('challenger',agent(),120)}${bars('rival',game.spec.name,game.spec.hp)}</div>
     <div class="field"><canvas aria-label="Side view of the tournament"></canvas><div class="banner"></div></div>
     <div class="callout" role="status"></div><div class="deck"></div>
     <div class="break" hidden></div></div>`;
   muteLabel();root.scrollTop=0;find('.ring').focus({preventScroll:true});
   view=new Frost.View(find('canvas'),images,game);
   observer=new ResizeObserver(()=>{view.resize();view.paint()});observer.observe(view.canvas);
   input=Frost.bind(root,game,pause,()=>game&&!paused);
   previous=0;accumulator=0;lastMode='';finishDelay=0;
   update();view.paint();frame=requestAnimationFrame(loop);
 }
 function controls(){
   const g=game;
   switch(g.mode){
    case 'fight':return `<div class="pad">${key('left','←<small>Left</small>')+key('right','→<small>Right</small>')+key('guard','Guard')+key('attack','Attack','strike')+key('dodge','Dodge')+key('charge','Charge')+(g.training?button('skip','Skip'):key('awaken','Awaken','awake'))+key('special','Special','special')}</div>`;
    case 'intro':return `<div class="arch">The Architect</div>You've been fighting with only a fraction of your potential. Stop holding back. Awaken.${key('awaken','Awaken · Hold 2s','cta')}${key('auto','Activate with one tap')}`;
    case 'ascend':return title('True power awakened','Aurora Ascension');
    case 'showdown':return `<div class="arch">Zenith</div>Now, challenger.<br>Show me everything you've got.${key('special','Aurora Breaker','cta')}`;
    case 'clash':return `<div class="force"><i></i></div>${key('power','Hold or tap · Space','cta')}`;
    case 'impact':return title('Energy clash',g.success?'Breakthrough':'Regroup');
    case 'won':return title('Round clear','Victory');
    case 'lost':return title('Round lost','Defeat');
    case 'trained':return title('Training complete','Ready to fight');
   }
 }
 function soundtrack(){
   sound.ambient(paused||game.mode==='lost'?'quiet':game.mode==='won'?'permission':
     game.mode==='ascend'||game.awake>0?'ascend':game.phase?'eclipse':game.spec.id);
   if(game.mode==='intro')sound.preload('ascend');
 }
 function update(){
   const g=game,p=g.hero,e=g.enemy;
   if(g.mode==='fight'&&g.round===2)soundtrack();
   if(lastMode!==g.mode){
     lastMode=g.mode;input.clear();soundtrack();
     find('.deck').innerHTML=controls();
     find('.field').classList.toggle('eclipse',g.phase);
     view.resize();
   }
   const text=(node,value)=>{if(node.textContent!==value)node.textContent=value};
   const bar=(id,f,max)=>{
     const n=find(id);
     n.querySelector('.hp i').style.transform='scaleX('+f.hp/max+')';
     n.querySelector('.ki i').style.transform='scaleX('+f.energy/100+')';
     text(n.querySelector('.hp span'),f.hp+' HP');text(n.querySelector('.ki span'),Math.floor(f.energy)+' EN');
   };
   bar('#challenger',p,120);bar('#rival',e,g.spec.hp);
   let message='',banner='';
   if(g.mode==='fight'){
     if(g.training)message=(g.lesson+1)+'/6 · '+Frost.drills[g.lesson];
     else message=p.state==='charge'?'Charging · '+Math.floor(p.energy)+' / 100':g.ttl?g.notice:g.counter?'Counter now · Attack':g.distance>158?'Close the gap or charge':'Attack in rhythm';
     if(g.warning)banner=g.warning+' · '+Math.max(.1,e.delay-e.age).toFixed(1)+'s';
     else if(g.counter)banner='Counter now';
     else if(g.awake)banner='Ascension · '+Math.ceil(g.awake)+'s';
     else if(g.phase)banner='Eclipse form';
     else if(g.ttl&&g.training)banner=g.notice;
     const charge=find('[data-key=charge]');
     charge.classList.toggle('charging',p.state==='charge');
     charge.classList.toggle('pressed',g.held.has('charge'));
     text(charge,p.state==='charge'?'Charging':p.energy>=100?'Full':'Charge');
     find('.strike').classList.toggle('link',g.link>0&&g.combo<3&&!g.buffer);
     const special=find('.special');
     text(special,(g.awake?'Aurora':'Special')+' '+g.cost);
     special.classList.toggle('lit',p.energy>=g.cost);
     if(!g.training){
       const awaken=find('.awake');
       awaken.disabled=!g.phase||!!g.awake||g.focus<100;
       text(awaken,g.awake?Math.ceil(g.awake)+'s':g.phase?Math.floor(g.focus)+'%':'Awaken');
     }
   }else if(g.mode==='intro'){
     banner='Eclipse form';message='Awakening · '+Math.floor(g.hold*50)+'%';
   }else if(g.mode==='clash'){
     banner=g.final?'Final energy clash':'Energy clash';
     message=(g.awake?'Aurora Breaker':'Frost Breaker')+' vs '+g.spec.special+' · '+Math.ceil(5-g.clock)+'s';
     find('.force i').style.width=g.power*100+'%';
   }else if(g.mode==='showdown'){
     banner='Final energy clash';message='Eclipse Cannon incoming';
   }
   const label=find('.banner');
   text(label,banner);label.className='banner '+(g.warning?e.kind:'golden');
   text(find('.callout'),message);
 }
 function loop(now){
   if(!game||paused)return;
   accumulator+=previous?Math.min(.1,(now-previous)/1000):0;previous=now;
   while(accumulator>=Frost.step){
     game.tick();accumulator-=Frost.step;
     if(lastMode!==game.mode){
       update();
       if(['lost','won','trained'].includes(game.mode))finish();
     }
   }
   if(finishDelay&&game.clock>=finishDelay){show(run.stage);return}
   update();view.paint();frame=requestAnimationFrame(loop);
 }
 function finish(){
   finishDelay=1.45;
   if(game.mode==='trained'){
     run.tutorial=true;run.stage=run.complete?'award':'bracket';sound.play('combo');
   }else if(game.mode==='lost'){
     run.losses++;run.stage='defeat';sound.play('defeat');
   }else{
     run.defeated.push(game.spec.id);run.losses=0;
     run.stage=run.defeated.length===3?'ceremony':'win';
     if(run.stage==='ceremony'){
       earned=completeTournament();run.complete=true;
       if(player.tournamentReplay){delete player.tournamentReplay;run=player.tournament;run.active=true;run.stage='ceremony'}
     }
     sound.play('victory');
   }
   save();
 }
 function pause(){
   if(!game||paused)return;
   paused=true;cancelAnimationFrame(frame);input.clear();soundtrack();
   const box=find('.break');box.hidden=false;
   box.innerHTML=title('Time suspended','Paused')+main('resume','Resume')+button('exit','Mission control')+guide;
   find('.deck').inert=true;find('[data-arena=resume]').focus();
 }
 function resume(){
   if(!paused)return;
   paused=false;find('.break').hidden=true;find('.deck').inert=false;
   find('.ring').focus();previous=0;soundtrack();frame=requestAnimationFrame(loop);
 }
 root.addEventListener('cancel',e=>{e.preventDefault();if(game)paused?resume():pause();else exit()});
 root.addEventListener('click',e=>{
   const id=e.target.closest('[data-arena]')?.dataset.arena;
   if(!id)return;
   if(id==='mute'){player.muted=!player.muted;save();render();sound.activate();find('[data-arena=mute]').innerHTML=icon(player.muted?'mute':'sound');muteLabel();return}
   sound.activate();sound.play('tap');
   if(id==='pause')return pause();
   if(id==='resume')return resume();
   if(id==='exit')return exit();
   if(id==='assist'){run.assist=!run.assist;return show(run.stage)}
   if(id==='skip')return show(run.complete?'award':'bracket');
   if(id==='practice')return show('drill');
   if(id==='replay'){
     run.active=false;run=player.tournamentReplay=fresh();earned=false;return show('pass');
   }
   if(id==='award')sound.play('medal');
   show(id);
 });
 return {start};
})();
if(player.tournamentReplay?.active||player.tournament?.active)tournament.start();
