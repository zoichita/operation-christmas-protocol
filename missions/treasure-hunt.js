const treasure=(()=>{
// LAN previews over plain HTTP can lack SubtleCrypto. This is the standard
// SHA-256 compression of one padded block containing exactly four ASCII digits.
// Only the existing digest is compared. No code is sent over the network.
function packageDigest4(value){
 if(!/^[0-9]{4}$/.test(value))throw new TypeError('Expected four digits');
 const K=[
  0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
  0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
  0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
  0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
  0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
  0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
  0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
  0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 const initial=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
 const w=new Uint32Array(64),rotate=(x,n)=>(x>>>n)|(x<<(32-n));
 for(const digit of value)w[0]=(w[0]<<8)|digit.charCodeAt(0);
 w[1]=0x80000000;w[15]=32;
 for(let j=16;j<64;j++){
   const x=w[j-15],y=w[j-2];
   w[j]=w[j-16]+(rotate(x,7)^rotate(x,18)^(x>>>3))+w[j-7]+(rotate(y,17)^rotate(y,19)^(y>>>10));
 }
 let [a,b,c,d,e,f,g,h]=initial;
 for(let j=0;j<64;j++){
   const t=h+(rotate(e,6)^rotate(e,11)^rotate(e,25))+((e&f)^(~e&g))+K[j]+w[j];
   const u=(rotate(a,2)^rotate(a,13)^rotate(a,22))+((a&b)^(a&c)^(b&c));
   h=g;g=f;f=e;e=(d+t)|0;d=c;c=b;b=a;a=(t+u)|0;
 }
 return [a,b,c,d,e,f,g,h].map((v,j)=>((v+initial[j])>>>0).toString(16).padStart(8,'0')).join('');
}

 const D=LastFile,G=D.games,root=$('#hunt'),cache=new Map();
 const endStages=['ready','film','identity','dark','photo','letter','full','wedding','permission','certificate','large','done','memories','replays'];
 const warm=endStages.slice(2,-1);
 const b=(id,label,style='',off=false)=>`<button data-f="${id}" class="${style}" ${off?'disabled':''}>${label}</button>`;
 const main=(id,label,off=false)=>b(id,label,'gold6',off);
 const head=(sub,name)=>'<small>'+sub+'</small><h2>'+name+'</h2>';
 const p=s=>'<p>'+s+'</p>';
 const img=(src,alt)=>'<img src="assets/'+src+'" alt="'+alt+'">';
 const desk='final/desk.webp',cabin='wilderness/cabin.webp';
 let r,stage,puzzle,i,epoch=0,timer,paused,frame,cert,note,busy,playing,practice,review=-1;
 const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const agent=()=>escapeText(player.name||'01');
 function fresh(){return {stage:'opening',count:0,puzzle:G.init(),active:true,activated:false,solved:false,hintLog:[0,0,0,0,0]}}
 function normalise(s){
   if(!s||typeof s!=='object'||Array.isArray(s))s=fresh();
   if(!Array.isArray(s.hintLog)||s.hintLog.length!==5)s.hintLog=fresh().hintLog;
   if(player.completed.includes('gift')){
     s.count=5;s.reward=true;
     if(!['recovered',...endStages].includes(s.stage))s.stage='ready';
     if(!s.finished&&['large','certificate','done','memories','replays'].includes(s.stage)&&!s.authorised)s.stage='ready';
     if(['dark','photo','letter','full','wedding','permission','certificate','large','done','memories','replays'].includes(s.stage)&&!s.revealed)s.stage='identity';
   }else{
     if(!Number.isInteger(s.count)||s.count<0||s.count>4)return fresh();
     s.finished=s.reward=s.revealed=s.authorised=false;
     if(!['opening','radio','desk','file','puzzle','clue','auth','recovered'].includes(s.stage)||s.stage==='recovered'&&!s.count)s.stage='desk';
     if(!G.valid(s.puzzle,s.count)){s.puzzle=G.init();s.solved=false;s.stage='desk'}
     // Preserve an already earned legacy clue, including either order of the old T tiles.
     if((s.count===0||s.count===4)&&s.puzzle.edition!==11){
       const old=s.puzzle;
       const earned=s.solved&&(s.count===0?['1,0,3,4,2','1,3,0,4,2'].includes(old.tiles.join()):old.rotation===5);
       s.puzzle=G.init();
       if(earned){
         if(s.count===0)s.puzzle.tiles=[1,3,0,4,2];
         else Object.assign(s.puzzle,{rotation:5,answer:D.places[4]});
       }
     }
     if(s.stage==='recovered'){s.activated=false;s.searching=false;s.solved=false}
     if(s.solved){
       const test=JSON.parse(JSON.stringify(s.puzzle));
       if(G.act(s.count,test,'check')!==true)s.solved=false;
     }
     if(!s.activated){s.solved=false;if(['puzzle','auth','clue'].includes(s.stage))s.stage='desk'}
     if(!s.solved&&['auth','clue'].includes(s.stage))s.stage='puzzle';
   }
   return s;
 }
 function load(src){
   if(!cache.has(src)){
     const image=new Image();image.src='assets/'+src;
     const task=image.decode().then(()=>image,()=>{if(cache.get(src)===task)cache.delete(src);return null});
     cache.set(src,task);
   }
   return cache.get(src);
 }
 function needs(){
   if(stage==='photo')return ['final/memory.webp'];
   if(stage==='film')return D.scenes.slice(0,5);
   if(stage==='memories')return D.scenes;
   if(['opening','radio'].includes(stage))return [cabin];
   if(warm.includes(stage))return [];
   if(stage==='puzzle')return [desk,...(i===1?['tournament/faces.webp']:i===4?[D.art[4]]:[])];
   if(stage==='file'&&i)return [desk,D.art[i]];
   return [desk];
 }
 function music(){
   sound.ambient(paused||stage==='dark'||stage==='film'&&frame>=5?'quiet':
    ['permission','certificate','done','memories','large'].includes(stage)?'celebrate':
    warm.includes(stage)&&stage!=='identity'?'promise':r.count>2?'sealed':'desk');
 }
 const totals=()=>player.completed.length+'/6 MISSIONS · '+player.xp+'/600 XP\n'+r.count+'/5 TREASURES · '+D.items.filter(x=>player.inventory.includes(x)).length+'/5 ARTEFACTS';
 function content(){
   if(paused)return head('Progress saved','Paused')+main('resume','Resume')+b('exit','Mission control');
   switch(stage){
    case 'opening':return head('Mission 06 · The Treasure Hunt','The Final Five')+img(cabin,'Outpost 25')+p('EVERY CHALLENGE HAD A PURPOSE.\nEVERY VICTORY LED YOU HERE.')+main('radio','Receive transmission')+b('desk','Skip cinematic');
    case 'radio':return head('Agent '+agent()+' · Outpost 25','The Architect')+b('desk','Skip cinematic')+p(D.intro)+main('desk','Open operations desk');
    case 'desk':return head('Outpost 25 · '+r.count+' / 5 recovered','Operations desk')+
     '<progress aria-label="Recovered packages" max="5" value="'+r.count+'"></progress>'+p('Open envelope 0'+(r.count+1)+'. Keep every package sealed until final authorisation.')+
     D.items.map((item,k)=>b('envelope:'+k,'<i>0'+(k+1)+'</i><span>'+item+'<em>'+(k<r.count?'Recovered · Keep sealed':k>r.count?'Classified':r.solved?r.searching?'Awaiting authentication':'Location decrypted':r.activated?'Puzzle in progress':'Available')+'</em></span>','envelope',k>r.count)).join('');
    case 'file':return head('Treasure 0'+(i+1),D.titles[i])+(i?img(D.art[i],D.items[i]):'<div class="paper">'+head('NS–01 / Restricted','Delivery Manifest')+p('Issued to Agent '+agent()+' on December 25.\nChristmas presents · Destination classified')+'</div>')+main('activate','Activate '+D.items[i]);
    case 'puzzle':{
      const hints=D.hints[i],level=puzzle.hints;
      const hint=level?hints[Math.min(level,hints.length)-1]+(i===3&&level>=3&&puzzle.path.length<8?' Next · '+G.directions[G.route[puzzle.path.length-1]]:''):'';
      return head((practice?'Practice':'Treasure 0'+(i+1))+' · '+(i===0?'CLASSIFIED CHRONICLES':D.items[i]),D.titles[i])+(hint?p(hint):'')+G.render(i,puzzle,b,main);
    }
    case 'clue':case 'auth':case 'review':{
      const j=review>=0?review:i;
      return head(j===4?'TRANSMISSION DECRYPTED':'Location decrypted',D.places[j])+p(D.clues[j])+
       (practice?main('replays','Back to practice'):review>=0?p('Recovered · Keep sealed')+main('desk','Return to desk'):
        p('Search this location only if safely accessible. Bring the package back sealed.')+
        (stage==='clue'?main('auth','I found the package'):
         '<form><label>Package 0'+(i+1)+' · Four-digit code<input type="text" name="pin" maxlength="4" inputmode="numeric" autocomplete="off" spellcheck="false"></label><button class="gold6" type="submit">Authenticate</button></form>'));
    }
    case 'recovered':return head('Package integrity · Sealed','Treasure 0'+r.count+' authenticated')+'<div class="seal6">✓</div>'+p('KEEP SEALED · DO NOT OPEN\nBring the package to your collection point.')+p(D.comments[r.count-1])+(r.count===5?p('+100 XP · Legendary Christmas Agent\n'+totals())+main('ready','Gather all five packages'):main('desk','Next envelope'));
    default:return D.ending(stage,{b,main,head,p,img,cert,totals:totals(),frame,still:still()});
   }
 }
 function go(next,cue='',keep=false){
   clearTimeout(timer);playing=false;
   stage=next;
   if(!practice&&stage!=='review'){
     r.stage=next;
     if(next==='identity')r.revealed=true;
     if(next==='permission')r.authorised=true;
     if(next==='done')r.finished=true;
   }
   if(next==='film'&&!keep)frame=0;
   save();paint(cue,keep);
 }
 async function paint(cue='',keep=false){
   const token=++epoch,scroll=root.scrollTop;
   busy=true;
   root.querySelector('.pending6')?.remove();
   root.insertAdjacentHTML('beforeend','<div class="pending6" role="status">Opening file…</div>');
   const loaded=await Promise.all((paused?[]:needs()).map(load));
   if(token!==epoch||!r)return;
   busy=false;
   if(loaded.some(v=>!v)){
     root.querySelector('section')?.setAttribute('inert','');
     root.querySelector('.pending6').innerHTML='Artwork unavailable'+b('retry','Retry')+b('exit','Exit');return;
   }
   if(['certificate','done','large'].includes(stage)&&!cert)cert=D.certificate(player);
   const personal=warm.includes(stage),dark=['film','dark'].includes(stage);
   root.className=(personal?'warm ':'')+(dark?'black ':'')+(paused?'stopped':'');
   root.dataset.scene=stage;
   const deskBack=['file','puzzle','auth','review','clue'].includes(stage);
   const controls=paused?'':b('pause','Ⅱ Pause')+(practice?b('replays','Practice'):deskBack?b('desk','Desk'):b('exit','Exit'))+
     (stage==='puzzle'?b('hint','Hint'):r.finished&&stage!=='done'?b('done','End'):'')+b('mute',player.muted?'Sound off':'Sound on');
   root.innerHTML='<section><div class="bar6">'+controls+'</div><div class="page6" tabindex="-1">'+(note&&!paused?'<div role="alert">'+note+'</div>':'')+content()+'</div></section>';
   const field=root.querySelector('#answer6');
   if(field)field.value=puzzle.answer;
   root.querySelector('.page6').focus({preventScroll:true});root.scrollTop=keep?scroll:0;
   music();if(cue&&!paused)sound.play(cue);
   if(paused)return;
   if(stage==='radio')load(desk);
   if(stage==='film'&&!still())timer=setTimeout(()=>{if(++frame<7)paint();else go('identity')},frame<5?2400:frame===5?5600:2200);
   if(stage==='dark')timer=setTimeout(()=>go('photo'),still()?0:2000);
 }
 function start(){
   if(root.open||!player.completed.includes('mountain')||!D.items.every(x=>player.inventory.includes(x)))return;
   r=player.hunt=normalise(player.hunt);r.active=true;practice=paused=false;note='';frame=0;review=-1;
   puzzle=r.puzzle;i=r.count;root.showModal();document.body.classList.add('in-hunt');go(r.stage);
 }
 function exit(){
   ++epoch;clearTimeout(timer);r.active=false;save();r=null;cert=null;cache.clear();
   root.close();root.replaceChildren();root.removeAttribute('data-scene');root.className='';document.body.classList.remove('in-hunt');sound.ambient('menu');render();$('.hero button').focus();
 }
 function pause(){
   if(!r||paused)return;
   paused=true;clearTimeout(timer);playing=false;sound.ambient('quiet');paint();
 }
 function signal(slow){
   clearTimeout(timer);puzzle.static=false;puzzle.tiles=[];save();
   const seq=G.signals[puzzle.round],beam=root.querySelector('.beam');
   root.querySelectorAll('.tile').forEach(el=>{el.textContent='—';el.disabled=true});
   let pos=0;playing=true;
   function pulse(){
     const n=seq[pos++];
     beam.innerHTML=G.symbol(n);sound.play('pulse'+n);
     timer=setTimeout(()=>{
       beam.textContent='…';
       if(pos===seq.length){playing=false;beam.textContent='Your turn'}
       else timer=setTimeout(pulse,slow?310:180);
     },slow?950:550);
   }
   pulse();
 }
 root.addEventListener('input',e=>{
   if(e.target.id!=='answer6')return;
   puzzle.answer=e.target.value=e.target.value.replace(/[^a-z]/gi,'').toUpperCase().slice(0,7);
   if(!practice)save();
 });
 root.addEventListener('keydown',e=>{
   if(e.target.id==='answer6'&&e.key==='Enter'){
     e.preventDefault();root.querySelector('[data-f=check]').click();
   }
 });
 function revealField(){
   const field=root.querySelector('#answer6');
   if(field&&field===document.activeElement)field.scrollIntoView({block:'center'});
 }
 root.addEventListener('focusin',e=>{if(e.target.id==='answer6')requestAnimationFrame(revealField)});
 window.visualViewport?.addEventListener('resize',revealField);
 // Some touch browsers suppress the click immediately following a wheel drag.
 // Pair inspection is idempotent and never writes to the answer field.
 function inspectPair(button){
   if(busy||paused||stage!=='puzzle'||i!==4)return;
   const n=Number(button.dataset.f.split(':')[1]);
   if(puzzle.pair===n)return;
   puzzle.pair=n;
   root.querySelector('.decoder').innerHTML=G.wheel(puzzle.rotation,n);
   root.querySelector('.pair6').textContent=G.pairLabel(puzzle);
   for(const el of root.querySelectorAll('.code6 button'))el.classList.toggle('chosen',el===button);
   if(!practice)save();
 }
 root.addEventListener('pointerup',e=>{
   const button=e.target.closest('.code6 button');
   if(button&&e.pointerType==='touch'&&document.elementFromPoint(e.clientX,e.clientY)===button)inspectPair(button);
 });
 let drag=null;
 const bearing=(e,d)=>Math.atan2(e.clientY-d.y,e.clientX-d.x);
 root.addEventListener('pointerdown',e=>{
   const svg=e.target.closest('.decoder');
   if(!svg||!e.isPrimary||e.button!==0)return;
   const box=svg.getBoundingClientRect();
   const d={x:box.left+box.width/2,y:box.top+box.height/2,id:e.pointerId,svg,start:puzzle.rotation};
   if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<box.width*.1)return;
   svg.setPointerCapture(d.id);d.angle=bearing(e,d);drag=d;
 });
 root.addEventListener('pointermove',e=>{
   const d=drag;
   if(!d||d.id!==e.pointerId||!d.svg.isConnected||paused)return;
   const steps=Math.round((bearing(e,d)-d.angle)*13/Math.PI);
   const shift=(d.start+steps+26)%26;
   if(shift===puzzle.rotation)return;
   puzzle.rotation=shift;
   d.svg.innerHTML=G.wheel(shift,puzzle.pair);
   root.querySelector('#shift6').innerHTML='Shift '+shift+'<br>A ↔ '+String.fromCharCode(65+shift);
   root.querySelector('.pair6').textContent=G.pairLabel(puzzle);
   if(!practice)save();
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(type,e=>{
   if(drag?.id===e.pointerId)drag=null;
 });

 root.addEventListener('submit',async e=>{
   e.preventDefault();
   if(busy||paused||practice||stage!=='auth'||!r.solved||r.count!==i||i>=5)return;
   const token=epoch,form=e.target,field=form.elements.pin,value=field.value;
   busy=true;let ok=false;
   try{
     if(/^[0-9]{4}$/.test(value)){
       let digest;
       if(globalThis.crypto?.subtle){
         const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
         digest=Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');
       }else digest=packageDigest4(value);
       ok=digest===packageChecks[i];
     }
     note=ok?'':'Authentication unsuccessful. Check the code attached to your recovered package.';
   }catch{note='Verification unavailable. Use localhost or HTTPS in a modern browser.'}
   if(token!==epoch||!r)return;
   busy=false;field.value='';
   if(!ok){go('auth','warn');return}
   r.count++;r.searching=false;
   if(r.count===5){r.stage='recovered';completeTreasure(r)}
   else{r.puzzle=G.init();r.solved=r.activated=false}
   i=r.count;puzzle=r.puzzle;go('recovered','stage');render();
 });
 root.addEventListener('click',e=>{
   const el=e.target.closest('[data-f]');if(!el||!r||!root.contains(el))return;
   const [key,arg]=el.dataset.f.split(':'),n=Number(arg);
   if(key==='exit'){exit();return}
   if(key==='pause'){pause();return}
   if(busy)return;
   if(key==='mute'){player.muted=!player.muted;save();sound.activate();render();el.textContent=player.muted?'Sound off':'Sound on';return}
   sound.activate();note='';
   switch(key){
    case 'resume':paused=false;paint();return;
    case 'retry':paint();return;
    case 'desk':review=-1;go('desk','paper');return;
    case 'envelope':
      if(n<r.count){review=n;go('review');return}
      if(n!==r.count)return;
      go(r.solved?r.searching?'auth':'clue':r.activated?'puzzle':'file','seal');return;
    case 'activate':r.activated=true;if(still()&&i===2)puzzle.static=true;go('puzzle','link');return;
    case 'auth':if(r.solved&&!practice){r.searching=true;go('auth')}return;
    case 'practice':if(!r.finished)return;practice=true;i=n;puzzle=G.init();puzzle.static=still();go('puzzle');return;
    case 'done':case 'replays':practice=false;i=r.count;puzzle=r.puzzle;go(key);return;
    case 'play':case 'slow':signal(key==='slow');return;
    case 'pair':inspectPair(el);return;
    case 'hint':puzzle.hints=Math.min(99,puzzle.hints+1);if(!practice)r.hintLog[i]=puzzle.hints;if(i===2&&puzzle.hints>=3)puzzle.static=true;go('puzzle');return;
    case 'radio':go('radio','link');return;
    default:
      if(endStages.includes(key)&&r.reward){
        go(key,key==='film'?'seal':key==='wedding'?'ring':key==='certificate'?'medal':'');return;
      }
      if(stage!=='puzzle'||playing&&key!=='static')return;
      const result=G.act(i,puzzle,key,n);
      if(result===true){if(!practice)r.solved=true;go('clue','stage');return}
      note=result;go('puzzle',['left','right'].includes(key)?'turn':key==='skill'?'match':key==='move'?'step':'tap',!note);
   }
 });
 root.addEventListener('cancel',e=>{e.preventDefault();if(paused){paused=false;paint()}else pause()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 window.addEventListener('pagehide',pause);
 return {start};
})();
if(player.hunt?.active)treasure.start();
