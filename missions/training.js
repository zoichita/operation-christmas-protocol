const training=(()=>{
 const root=document.querySelector('#training'),find=s=>root.querySelector(s),path='assets/training/';
 const images={},tasks=new Map();
 let run,game,scene,stage,station,paused,frame,observer,previous,ending,epoch=0,earned=false,queued=false;
 const button=(id,label,primary=false)=>`<button data-gym="${id}" class="${primary?'cta':''}">${label}</button>`;
 const title=(k,h)=>`<div class="kicker">${k}</div><h2>${h}</h2>`;
 const art=(name,alt)=>`<img class="illustration" src="${images[name].src}" alt="${alt}">`;
 const top=active=>`<div class="gymbar">${active?button('pause','Ⅱ Pause'):button('exit','‹ Exit')}<span>${active?Gym.stations[station][0]:'Northstar / 04'}</span>${button('mute',icon(player.muted?'mute':'sound'))}</div>`;
 const names=['bench','reflex','bag'];
 const sum=Gym.sum;
 function load(id){
   if(tasks.has(id))return tasks.get(id);
   const img=new Image();
   img.src=id==='cadence'?'assets/tournament/cadence.svg':path+id+(['bag','trail'].includes(id)?'.svg':'.webp');
   const task=img.decode().then(()=>{
     if(tasks.get(id)===task)images[id]=img;
     return true;
   }).catch(()=>{if(tasks.get(id)===task)tasks.delete(id);return false});
   tasks.set(id,task);return task;
 }
 const resources=i=>['studio',i===0?'bench':'boxer',...(i===2?['bag']:[])];
 function screen(body,active=false){
   root.innerHTML=top(active)+`<div tabindex="-1" class="${active?'session':'gym-page'}">${body}</div>`;
   find('[data-gym=mute]').ariaLabel=player.muted?'Enable sound':'Mute sound';
   root.scrollTop=0;root.lastElementChild.focus({preventScroll:true});
 }
 function dispose(){
   cancelAnimationFrame(frame);observer?.disconnect();scene=null;game=null;paused=false;ending=0;queued=false;
 }
 function exit(){
   ++epoch;dispose();run.active=false;save();root.close();root.replaceChildren();root.removeAttribute('style');
   tasks.clear();for(const k in images)delete images[k];
   document.body.classList.remove('in-training');sound.ambient('menu');render();$('.hero button').focus({preventScroll:true});
 }
 function start(){
   if(!player.completed.includes('bolt')||!player.inventory.includes('Training Cadence'))return;
   run=player.trainingReplay??(player.training??=Gym.fresh());
   run.active=true;earned=false;document.body.classList.add('in-training');
   root.showModal();show(run.stage);
 }
 function hub(){
   return title('Strength. Reflexes. Coordination.','Project: Limit Break')+art('hub','Underground training centre')+
    `<div class="kicker">${run.completed} / 3 protocols complete</div>`+Gym.stations.map(([name,skill],i)=>{
      const available=i===run.completed;
      const status=i<run.completed?'✓ '+run.best[i]+' pts':available?'Enter ›':'Locked';
      return `<button class="station ${available?'ready':''}" data-gym="station" ${available?'':'disabled'}><span>0${i+1}</span><div>${name}<small>${skill}</small></div><b>${status}</b></button>`;
    }).join('')+(run.completed===3?button('report','Open assessment',true):'');
 }
 function assist(){
   return run.retries[station]>=2||run.assist[station]?button('assist','Assist Mode · '+(run.assist[station]?'On':'Off')):'';
 }
 function brief(){
   const [name,skill,tag,guide]=Gym.stations[station],i=run.sets.length,j=run.rounds.length;
   const rules=[`Set ${i+1}/3 · ${Gym.sets[i]?.reps} reps · ${Gym.sets[i]?.weight} kg<br>Space or tap Press`,
    `45 seconds · ${run.assist[1]?60:70}% accuracy required<br>Number keys 1–9 or tap pads`,
    `Round ${j+1}/5 · ${Gym.rounds[j]?.[0]}<br>J / K / L / I or tap the moves`];
   return title(skill,name)+`<p class="lead">${tag}</p><p>${guide}</p><p>${rules[station]}</p>`+assist()+
     button('begin','Begin '+name,true)+button('hub','‹ Training centre');
 }
 function result(){
   const i=run.completed-1;
   return title('Station 0'+(i+1)+' complete',Gym.stations[i][0])+
    (i===0?art('hub','Mountain training centre'):i===1?reflexStats(run.reflex):art('studio','Training studio'))+
    `<div class="kicker">${run.best[i]} points</div><p>${['Congratulations. Your imaginary personal record is officially ridiculous.',
      'At this speed, even Kael would be worried.','Excellent. The punching bag has officially requested annual leave.'][i]}</p>`+
    button(i===2?'report':'hub',i===2?'View assessment':'Return to training centre',true);
 }
 function reflexStats(s){
   return `<p>${s.hits} of ${s.spawned} targets · ${Gym.percent(s.hits,s.spawned).toFixed(1)}%<br>${s.expired} expired · ${s.wrong} incorrect · ${s.decoys} decoys<br>Best combo ${s.best} · ${s.score} pts<br>${s.times.length?Math.round(s.times.reduce((a,b)=>a+b)/s.times.length)+' ms average reaction':'No recorded hits'}</p>`;
 }
 function report(){
   const r=run.assessment;
   return title('Classified · In-game performance','Training assessment')+
    `<section class="grade"><div class="kicker">${escapeText(player.name||'01')} · ${r.overall}% overall</div><h3>${r.rank}</h3>
    ${r.values.map((n,i)=>`<div class="metric">${['Strength','Precision','Reflexes','Coordination'][i]}<b>${n}%</b><div style="width:${n}%"></div></div>`).join('')}
    <p>${sum(run.sets,'perfect')} perfect reps · ${run.reflex.best} best combo<br>${run.rounds.length} combinations · ${run.rounds.filter(r=>r.first).length} first try</p></section>`+button('terminal','Unlock classified terminal',true);
 }
 function content(){
   switch(stage){
   case 'entry':return title('Mountain facility · Restricted','Project: Limit Break')+art('entry','Reinforced mountain door and security terminal')+
     `<div class="reader">${art('cadence','Training Cadence')}<span>Training Cadence detected<br>Agent ${escapeText(player.name||'01')}</span></div>`+button('verify','Authenticate Training Cadence',true);
   case 'verify':return `<div class="vault" style="--door:url('${images.entry.src}');background-image:url('${images.hub.src}')"><i></i><i></i></div>`+
    title('Identity verified · Combat record confirmed','Access granted')+'<p>WELCOME, CHAMPION</p>'+button('intro','Read transmission',true);
   case 'intro':return title('Encrypted transmission','The Architect')+`<p class="transcript">${Gym.intro}</p>`+button('hub','Enter training centre',true);
   case 'hub':return hub();
   case 'station':return brief();
   case 'result':return result();
   case 'report':return report();
   case 'terminal':return art('map','Topographic map of a fictional snowy range')+title('Restricted · Sector 05','The Architect')+`<p class="transcript">${Gym.outro}</p>`+button('claim','Receive Trail Coordinates',true);
   case 'award':return title('Mission 04 complete','No Pain, No Gain')+art('trail','Trail Coordinates · Sector 05 — The Wilderness')+
     `<div class="kicker">${earned?'+100 XP':'Rewards recorded'}<br>Inventory acquired: Trail Coordinates<br>New mission unlocked<br>05 — The Wilderness</div>`+
     button('exit','Mission control',true)+button('replay','Replay training');
   }
 }
 async function show(id){
   const token=++epoch;
   dispose();stage=id;station=run.completed;
   if(station>=3&&['station','begin'].includes(id))stage='report';
   run.stage=stage==='begin'?'station':stage;save();
   const needs={entry:['entry','cadence'],verify:['entry','hub'],intro:['hub'],hub:['hub'],station:['studio'],
     begin:resources(station),result:station===1?['hub']:['studio'],terminal:['map'],award:['trail']}[stage]||[];
   if(needs.some(n=>!images[n])){
     if(!root.firstChild)screen(title('Northstar','Project: Limit Break'));
     root.lastElementChild.inert=true;
     root.insertAdjacentHTML('beforeend','<div class="gym-load" role="status">Preparing facility…</div>');
     const loaded=await Promise.all(needs.map(load));
     if(token!==epoch)return;
     if(!loaded.every(Boolean)){screen(title('Connection interrupted','Artwork unavailable')+button('reload','Retry',true));return}
   }
   root.dataset.screen=stage;
   const bg=images[needs[0]];
   if(bg)root.style.setProperty('--back','url("'+bg.src+'")');
   if(stage==='begin'){begin();return}
   sound.ambient(stage==='award'?'permission':'facility');
   screen(content());
   if(stage==='entry')load('hub');
   if(stage==='station')resources(station).forEach(load);
   if(stage==='verify')sound.play('scan');
   if(stage==='report'){load('map');sound.play('report')}
   if(stage==='terminal')load('trail');
   if(stage==='award')sound.play('medal');
 }
 function gameMarkup(){
   const readout=`<div class="readout"><span class="detail"></span><b class="points"></b><span class="${station?'clock':'energy'}"></span></div>`;
   const response='<div class="response" role="status"></div>';
   let controls;
   if(!station)controls=`<div class="meter" style="--good:${game.good*100}%;--perfect:${game.perfect*100}%"><i></i><i></i><i></i><b class="needle"></b></div>
     <div class="legend">× Miss　/ Weak　✓ Good　★ Perfect</div>${response}<button class="press cta" data-play="0">Press</button><div class="banter"></div>`;
   else if(station===1)controls=response+`<div class="machine">${Array.from({length:9},(_,i)=>`<button class="sensor" data-play="${i}"></button>`).join('')}</div>`;
   else controls=`<div class="sequence">${game.moves.map(()=>'<span class="sequence-slot"></span>').join('')}</div>${response}<div class="gloves">${Gym.moves.map((name,i)=>`<button data-play="${i}"><span>${Gym.symbols[i]}</span>${name}</button>`).join('')}</div>${button('review','Replay combination')}`;
   return `<div class="training-title"></div>${readout}<canvas aria-label="${Gym.stations[station][0]} exercise"></canvas><div class="panel">${controls}</div><div class="overlay" hidden></div>`;
 }
 function music(){sound.ambient(paused?'quiet':['strength','speed'+game.phase,'combo'][station])}
 function begin(){
   const assist=run.assist[station];
   game=station===0?new Gym.Bench(run.sets.length,assist):station===1?new Gym.Reflex(assist):new Gym.Bag(run.rounds.length,assist);
   screen(gameMarkup(),true);
   find('.session').classList.add(names[station]);
   scene=new Gym.Scene(root,images,station);
   observer=new ResizeObserver(()=>{scene.resize();scene.paint(game,ending)});
   observer.observe(scene.canvas);
   resume();
 }
 function resume(){
   find('.overlay').hidden=true;find('.panel').inert=false;
   find('.session').focus({preventScroll:true});
   const label=['Set '+(run.sets.length+1)+' / 3 · '+game.set?.title,'Phase '+(game.phase+1)+' · '+Gym.phases[game.phase]?.[0],'Round '+(game.round+1)+' / 5 · '+game.name];
   find('.training-title').textContent=label[station];
   paused=false;music();previous=performance.now();scene.paint(game,ending);
   cancelAnimationFrame(frame);frame=requestAnimationFrame(loop);
 }
 function overlay(html){
   cancelAnimationFrame(frame);paused=true;
   if(game.queue)game.queue.length=0;
   sound.ambient('quiet');find('.panel').inert=true;
   const box=find('.overlay');box.innerHTML=html;box.hidden=false;box.scrollTop=0;
   box.querySelector('button').focus({preventScroll:true});
 }
 function pause(){
   if(!game||paused)return;
   overlay(title('Time suspended','Paused')+button('resume','Resume',true)+button('exit','Mission control'));
 }
 function record(){
   const s=game.stats,ok=game.result==='pass';
   if(!ok){run.retries[station]++;(run.totalRetries??=[0,0,0])[station]++}
   if(station===0){
     (ok?run.sets:run.spent).push({...s});
     if(ok&&run.sets.length===3){run.best[0]=sum(run.sets,'score');run.completed=1}
   }else if(station===1){
     if(ok){run.reflex=s;run.best[1]=s.score;run.completed=2}
     else run.reflexFailures.push(s);
   }else{
     if(ok){
       run.rounds.push({...s,first:!run.retries[2]&&!run.roundReviews});
       run.roundReviews=0;
       if(run.rounds.length===5){run.best[2]=sum(run.rounds,'score');run.completed=3;run.assessment=Gym.report(run)}
     }else run.misses.push({round:game.round,inputs:game.inputs,correct:game.progress,reason:game.result});
   }
   if(ok)run.retries[station]=0;
   run.stage=run.completed>station?'result':'station';save();
 }
 function after(){
   if(run.completed>station){show('result');return}
   if(game.result==='pass'){
     overlay(title('Checkpoint saved',station===0?'Set complete':'Combination complete')+
       `<p>${station===0?"Not bad. Let's add some weight.":game.stats.score+' points · '+game.stats.seconds+' s'}</p>`+button('begin',station===0?'Next set':'Next combination',true));
   }else{
     const message=station===1?reflexStats(game.stats):station===2?`<p>${game.message}</p>`:'<p>Stamina restored. Retry this set with a full bar.</p>';
     overlay(title('Checkpoint retained',station===0?'Recovery':station===1?'Reflex report':'Review the sequence')+message+assist()+button('begin','Retry',true)+button('exit','Mission control'));
   }
 }
 function advance(now){
   let dt=Math.max(0,now-previous)/1000;previous=now;
   if(queued){
     ending+=dt;
     if(ending>=(game.round===4&&game.result==='pass'?2.4:game.result==='pass'?.65:.55)){after();return}
   }else{
     const spawned=game.stats?.spawned,cue=game.cue;
     while(dt>0&&!game.result&&!game.gap){
       const step=Math.min(.05,dt),audio=game.tick(step);dt-=step;
       if(audio)sound.play(audio);
     }
     if(station===1&&game.stats.spawned!==spawned)sound.play('target');
     if(station===2&&cue!==game.cue&&game.watching)sound.play('cue'+game.moves[game.cue]);
     if(game.gap){
       const text=game.phase===0?'Apparently, caffeine is a superpower.':game.stats.wrong?'Your reflexes are impressive. Your relationship with red buttons is concerning.':'Watch for gold and double targets.';
       overlay(title('Clock stopped',Gym.phases[game.phase+1][0])+`<p>${text}</p>`+button('next','Start phase '+(game.phase+2),true));return;
     }
     if(game.result)settle();
   }
   scene.paint(game,ending);
 }
 function settle(){
   queued=true;record();
   if(game.result==='pass')sound.play(run.completed===3?'limit':'combo');
 }
 function loop(now){
   if(!game||paused)return;
   advance(Math.max(now,previous));
   if(game&&!paused)frame=requestAnimationFrame(loop);
 }
 function input(n){
   if(!game||paused||queued)return;
   advance(performance.now());
   if(!game||paused||queued)return;
   const feedback=game.input(n);
   if(feedback)sound.play(feedback);
   if(game.result)settle();
   scene.paint(game);
 }
 root.addEventListener('pointerdown',e=>{
   const target=e.target.closest('[data-play]');
   if(!target||e.button!==0)return;
   e.preventDefault();sound.activate();input(+target.dataset.play);
 });
 root.addEventListener('click',e=>{
   const play=e.target.closest('[data-play]');
   if(play&&e.detail===0)input(+play.dataset.play);
   const id=e.target.closest('[data-gym]')?.dataset.gym;if(!id)return;
   if(id==='mute'){player.muted=!player.muted;save();render();sound.activate();const b=find('[data-gym=mute]');b.innerHTML=icon(player.muted?'mute':'sound');b.ariaLabel=player.muted?'Enable sound':'Mute sound';return}
   sound.activate();sound.play('tap');
   switch(id){
    case 'exit':exit();return;
    case 'pause':pause();return;
    case 'resume':resume();return;
    case 'reload':show(stage);return;
    case 'assist':run.assist[station]=!run.assist[station];save();if(!game){show('station');return}e.target.textContent='Assist Mode · '+(run.assist[station]?'On':'Off');return;
    case 'review':
      if(queued||paused)return;
      run.replays++;run.roundReviews=(run.roundReviews||0)+1;
      if(game.inputs)run.misses.push({round:game.round,inputs:game.inputs,correct:game.progress,reason:'review'});
      show('begin');return;
    case 'next':if(game?.gap){game.phase++;game.begin();resume()}return;
    case 'verify':run.authenticated=true;break;
    case 'hub':run.entered=true;break;
    case 'claim':
      earned=completeTraining(run);
      if(run===player.trainingReplay){delete player.trainingReplay;run=player.training;run.active=true}
      sound.play('complete');show('award');return;
    case 'replay':
      run.active=false;run=player.trainingReplay=Gym.fresh();earned=false;show('entry');return;
   }
   show(id);
 });
 root.addEventListener('keydown',e=>{
   if(!game||paused||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
   const k=e.key.toLowerCase(),index=[' ','123456789','jkli'][station].indexOf(k);
   if(index>=0){e.preventDefault();input(index)}
 });
 root.addEventListener('cancel',e=>{e.preventDefault();if(!game)exit();else if(!paused)pause();else if(find('[data-gym=resume]'))resume()});
 window.addEventListener('blur',pause);window.addEventListener('pagehide',pause);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 return {start};
})();
if(player.trainingReplay?.active||player.training?.active)training.start();
