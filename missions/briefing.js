const opening=(()=>{
 const layer=$('#opening'), scene=$('#scene');
 const lines=[
  'Somewhere, hidden beyond your reach, are the rewards you seek.',
  'Your mission is simple.',
  'Find them.',
  'Your intelligence, strength, instincts and determination will be tested.',
  'Six missions. One objective.',
  'Every challenge brings you closer to what awaits you.'
 ];
 const title=$('.hero h1').outerHTML;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const agent=()=>escapeText(player.name||'01');
 const button=(id,label)=>`<button class="gold" data-step="${id}">${label} <span>›</span></button>`;
 let timers=[], replay=false;
 function later(fn,ms){timers.push(setTimeout(fn,ms));}
 function clear(){timers.forEach(clearTimeout);timers=[];}
 function frame(id,html){
   clear();
   layer.className=id;
   sound.ambient(['connect','transmit','identity','welcome'].includes(id)?'opening':id==='complete'?'permission':'brief');
   scene.innerHTML=html;
   layer.scrollTop=0;
   scene.tabIndex=-1;
   scene.focus({preventScroll:true});
   if(!replay && ['identity','welcome','file','orders','reveal'].includes(id)){
     player.scene=id;save();
   }
 }
 function start(id){
   replay=player.completed.length>0;
   document.body.classList.add('opening');
   layer.hidden=false;
   $('main').inert=$('header').inert=true;
   if(id==='intro'){
     if(replay){transmit();return;}
     frame('connect',`<div class="transmission"><div class="beacon">${icon('star')}</div>
      <small>Incoming transmission</small>
      ${button('enable','Enable sound')}
      <button data-step="silent">Continue silently</button></div>`);
     return;
   }
   ({identity,welcome,file,orders,reveal}[id]||identity)();
 }
 function home(){
   sound.ambient('menu');clear();layer.hidden=true;scene.replaceChildren();
   document.body.classList.remove('opening');
   $('main').inert=$('header').inert=false;
   render();$('.hero button').focus({preventScroll:true});
   window.scrollTo(0,0);
 }
 function transmit(){
   frame('transmit',`<div class="transmission"><small>Incoming transmission</small>
    <div id="line" aria-live="polite"></div></div><button id="skip" data-step="skip">Skip Cinematic ›</button>`);
   sound.play('link');
   let index=replay?0:player.line;
   function next(){
     if(index>=lines.length){
       $('#line').innerHTML=title+'<div class="stamp">Classified</div>';
       sound.play('impact');later(afterIntro,3500);return;
     }
     if(!replay){player.line=index;save();}
     const message=lines[index++];
     $('#line').innerHTML='<span class="sr"></span><span class="typing" aria-hidden="true"></span>';
     $('.sr').textContent=message;
     const typingTime=message.length*60;
     let chars=reduced.matches?message.length:0;
     function type(){
       $('.typing').textContent=message.slice(0,++chars);
       if(chars%3===1)sound.play('type');
       if(chars<message.length)later(type,60);
       else later(()=>{
         $('.typing').classList.add('out');later(next,300);
       },2200+(reduced.matches?typingTime:0));
     }
     type();
   }
   later(next,500);
 }
 function afterIntro(){player.name?welcome():identity();}
 function identity(){
   frame('identity',`<form><small>Secure connection established</small>
    <p>Every operation needs an agent.</p><h2><label for="name">Identify yourself.</label></h2>
    <input id="name" autocomplete="nickname" placeholder="Name or codename" maxlength="24" required aria-describedby="hint">
    <div id="hint" role="status">Up to 24 characters or tap a codename</div>
    <div class="aliases">${['Frost','Lynx','Ember'].map(alias=>`<button type="button" data-alias="${alias}">${alias}</button>`).join('')}</div>
    ${button('confirm','Confirm identity')}</form>`);
   $('form').onsubmit=e=>{
     e.preventDefault();
     const name=$('#name').value.trim();
     if(!/[\p{L}\p{N}]/u.test(name)||/[\u202a-\u202e\u2066-\u2069]/u.test(name)){
       $('#hint').textContent='Use a name with at least one letter or number.';
       $('#name').focus();return;
     }
     sound.activate();player.name=name;player.started=true;welcome();
   };
 }
 function welcome(){
   sound.play('link');
   frame('welcome',`<div><small>Identity confirmed.</small><h2>Welcome, Agent ${agent()}.</h2>
    <p>Your Christmas operation is about to begin.</p>${button('file','Open mission file')}</div>`);
 }
 function file(){
   sound.play('impact');
   frame('file',`<article>
    <div class="seal">${icon('star')} Northstar &nbsp; / &nbsp; NS–1225–01</div>
    <div class="stamp">Top Secret</div>
    <h2>The Briefing</h2>
    <div class="metadata">Christmas Day — December 25<br>From: The Architect<br>Codename: ${agent()}<br>Operation status: ACTIVE<br>Clearance level: RESTRICTED<br>Delivery route: <mark>Classified</mark></div>
    <p>Agent ${agent()},</p>
    <p>Your Christmas presents have been concealed.</p>
    <p>Their locations remain classified.</p>
    <p>To recover them, you must demonstrate your intelligence, combat instincts, physical determination and survival skills.</p>
    <p>Each completed mission will unlock the next stage of your operation.</p>
    <p>Along the way, you will collect evidence, experience points, achievements and essential clues.</p>
    <p>Keep everything you discover. Nothing is there by accident.</p>
    <p>Your final reward depends on your ability to connect the pieces.</p>
    <p>Good luck, Agent.</p>
    ${button('orders','Field notes · 2/2')}</article>`);
 }
 function orders(){
   frame('orders',`<article>
    <div class="seal">${icon('star')} Northstar &nbsp; / &nbsp; NS–1225–01B</div>
    <h2>Field notes</h2>
    <div class="metadata">Sender: The Architect<br>Identity: <mark>Classified</mark><br>Packages: 05</div>
    <p>Agent ${agent()}, five presents are missing. All five are somewhere inside your home. Leave the snow boots by the door.</p>
    <p>Your first piece of evidence is a Delivery Manifest. Accept this assignment and you’ll find it in your profile. Keep it close.</p>
    <p>Check the mission path after each assignment. A gold marker shows you where to go next. If a challenge takes a few attempts, you keep what you’ve earned.</p>
    <p><i>Your Christmas adventure begins now.</i></p>
    ${button('reveal','Break the seal')}
    <button class="back" data-step="file">‹ Review briefing</button></article>`);
 }
 function reveal(){
   sound.play('impact');
   frame('reveal',`<div class="vista"></div><div class="drift" aria-hidden="true"></div>
    <div class="hero">${title}<p>Mission 01 &nbsp; / &nbsp; The Briefing</p>
    ${button(replay?'home':'finish',replay?'Return to control':'Start mission')}</div>`);
   for(let i=0;i<70;i++){
     const flake=document.createElement('i');
     flake.style.cssText=`left:${Math.random()*100}%;animation-delay:-${Math.random()*16}s`;
     $('.drift').append(flake);
   }
 }
 function finish(){
   if(!completeBriefing()){home();return;}
   sound.play('complete');
   frame('complete',`<div><small>01 / 06 &nbsp; • &nbsp; The Briefing</small>
    <h2>Mission complete</h2><p>Agent ${agent()} &nbsp; / &nbsp; +100 XP<br>Delivery Manifest acquired</p>
    <div class="medal">${icon('star')} Achievement unlocked<br><b>The Chosen Agent</b></div>
    <p>Mission 02 unlocked · The Investigation</p>${button('home','Mission control')}</div>`);
   later(()=>sound.play('medal'),1000);
   later(home,7200);
 }
 layer.addEventListener('click',e=>{
   const target=e.target.closest('button');
   if(!target)return;
   const step=target.dataset.step;
   if(target.id==='volume'||['enable','silent'].includes(step)){
     player.muted=step?step==='silent':!player.muted;
     save();render();
   }
   sound.activate();sound.play('tap');
   if(target.dataset.alias){
     $('#name').value=target.dataset.alias;
     $('#hint').textContent='Codename selected: '+target.dataset.alias;
   }
   const go={enable:transmit,silent:transmit,skip:afterIntro,file,orders,reveal,finish,home}[step];
   if(go)go();
 });
 return {start,home};
})();
if(player.completed.length)opening.home();
else opening.start(player.scene);


