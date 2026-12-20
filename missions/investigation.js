const investigation=(()=>{
 const {people,questions,evidence,rules,timeline,tactics,hints}=blackwood;
 const root=$('#case'), assets='assets/investigation/';
 // Retain decoded images only while the case is active. The browser shares
 // these URLs with the CSS sprites and the study's inline image.
 const images=new Map();
 let pending=0;
 function preload(name){
   if(images.has(name))return images.get(name).ready;
   const image=new Image();
   image.decoding='async';
   image.src=assets+name+'.webp';
   const ready=image.decode().then(()=>{
     if(images.get(name)?.image===image)images.get(name).decoded=true;
   }).catch(()=>{
     if(images.get(name)?.image===image)images.delete(name);
   });
   images.set(name,{image,ready,decoded:false});
   return ready;
 }
 // Start on intent, never on a locked path or automatic focus on the menu.
 document.addEventListener('pointerdown',event=>{
   if(player.completed.includes('signal')&&event.target.closest('[data-go="1"]'))preload('world');
 });
 function sheets(){
   const needed=[];
   if(c.stage!=='dispatch')needed.push('world');
   if(c.stage==='study')needed.push('study');
   if(['object','board','montage'].includes(c.stage)||drawer==='thread'||
      (c.stage==='talk'&&c.answer===11)||(drawer==='file'&&c.found.length))needed.push('proof');
   if(['lounge','talk','trap','retry','slip','montage','confess','challenge'].includes(c.stage)||
      drawer==='file'||drawer==='thread')needed.push('cast');
   return needed.filter(name=>!images.get(name)?.decoded);
 }
 const freshCase=()=>({stage:'dispatch',found:[],asked:[],links:[],trap:false,report:false,complete:false,active:true,tries:[],help:{}});
 let c, drawer='', selected=null, note='', timer, priorFocus, earned=false, medalTimer;
 const found=i=>c.found.includes(evidence[i].id);
 const asked=i=>c.asked.includes(i);
 const ready=()=>evidence.slice(0,4).every(e=>found(e.i));
 const core=()=>questions.filter(q=>q.requires===undefined);
 const count=()=>core().filter(q=>asked(q.i)).length;
 const btn=(id,label,style='')=>`<button data-case="${id}" class="${style}">${label}</button>`;
 const next=(id,label)=>btn(id,label+' ›','primary');
 const head=(label,title)=>`<div class="eyebrow">${label}</div><h2>${title}</h2>`;
 const portrait=i=>`<span class="portrait" style="background-position:${i%4*100/3}% ${Math.floor(i/4)*100/3}%"></span>`;
 const art=i=>`<span class="exhibit" style="background-position:${i%2*100}% ${Math.floor(i/2)*50}%">${i===0?sole:''}</span>`;
 const sole=`<img class="sole" src="${assets}sole.svg" alt="Right boot with zigzag tread and triangular notch at the outer forefoot">`;
 const pass=`<img class="ticket" src="${assets}pass.svg" alt="The Frost Arena. Winter Combat Tournament. Admission: one challenger. Access level: verified.">`;
 const says=(face,words,who=2)=>`<div class="closeup">${portrait(face)}</div><div class="speech"><b>${people[who][0]}</b>${btn('read',escapeText(words),'line')}</div>`;
 const peopleList=()=>people.map(([name,role],i)=>{
   const profile=portrait(i*4)+`<span>${name}<sub>${role}</sub></span>`;
   return btn('talk:'+i,profile+`<b>${core().filter(q=>q.who===i&&asked(q.i)).length}/${i===2?4:3}</b>`,'person');
 }).join('');
 const objectDetails=i=>`${art(i)}<h3>${evidence[i].name}</h3><p>${evidence[i].text}</p>${evidence[i].note?`<p class="memo">${evidence[i].note}</p>`:''}`;
 const recap=()=>c.links.map(i=>`<p>${rules[i][1]}</p>`).join('');
 function file(){
   return `<article class="paper">${head('Classified · BW–024','Case File')}
    <h3>Timeline</h3>${timeline.filter(([, ,i,q])=>q!==undefined?asked(q):i===undefined||found(i)).map(([t,line])=>`<p><b>${t}</b> · ${line}</p>`).join('')}
    <h3>Evidence · ${c.found.length}/6</h3>${evidence.filter(e=>found(e.i)).map(e=>`<details><summary>${e.name}</summary>${objectDetails(e.i)}</details>`).join('')}
    <h3>Profiles &amp; statements</h3>${people.map(([name,role],i)=>`<details><summary>${name}</summary><div class="person">${portrait(i*4)}${role}</div>
    ${questions.filter(q=>q.who===i&&asked(q.i)).map(q=>`<b>${q.ask}</b><p>${q.reply}</p>${q.i===11?sole:''}`).join('')}
    ${i===2?c.tries.map(t=>`<p>${tactics[t][1]}</p>`).join(''):''}</details>`).join('')}
    <h3>Contradictions · ${c.links.length}/3</h3>${recap()}
    ${c.trap?'<p>Victor corrected a detail never made public.</p>':''}
    ${btn('back','‹ Close file')}${ready()?btn('study','Revisit study'):''}</article>`;
 }
 function study(){
   const needed=evidence.slice(0,4).filter(e=>found(e.i)).length;
   return head('Evidence · '+c.found.length+'/6','The study')+
    `<div class="room"><img src="${assets}study.webp" alt="Tracks across a study, a door reader, a snowy window, a desk, an armchair and a book.">
     ${evidence.map(e=>`<button class="pin ${found(e.i)?'seen':''}" aria-label="Inspect ${e.name}" data-case="inspect:${e.i}" style="left:${e.x}%;top:${e.y}%"><span>${found(e.i)?'✓':'+'}</span></button>`).join('')}</div>
     ${c.resume?next('resume','Resume investigation'):''}
     ${ready()?next('lounge','Question suspects'):'<p>Tap the scene · '+needed+'/4 essential clues</p>'}
     <details><summary>Search by location</summary>${['Floor','Door','Window','Desk','Chair','Book'].map((l,i)=>btn('inspect:'+i,l+(found(i)?' ✓':''))).join('')}</details>`;
 }
 function interview(){
   const i=c.person, answer=questions[c.answer];
   return says(answer?.face??[1,4,8][i],answer?.reply??people[i][2],i)+
    (c.answer===11?`<div class="compare">${art(0)}${sole}</div><p>Scene print · Right sole</p>`:'')+
    questions.filter(q=>q.who===i&&(q.requires===undefined||found(q.requires))).map(q=>btn('ask:'+q.i,(asked(q.i)?'✓ ':'')+q.ask+(q.requires!==undefined?' · Optional':''),'choice')).join('')+
    next('lounge','All suspects · '+count()+'/10');
 }
 function board(){
   const objects=evidence.filter(e=>found(e.i)).map(e=>btn('pick:'+e.i,art(e.i)+(c.links.includes(e.i)?'✓ ':'')+e.name,selected===e.i?'chosen':'')).join('');
   const records=questions.filter(q=>asked(q.i)).map(q=>btn('pair:'+q.i,`<b>${people[q.who][0]}</b>${q.reply}`,'choice')).join('');
   return head('Deductions · '+c.links.length+'/3','Evidence board')+
    (c.links.length===3?next('pattern','Review the pattern'):'')+
    `<div class="cork"><div class="objects">${objects}</div></div>`+
    (selected===null?'<p>Pin an object, then tap a statement it tests.</p>':`<div class="fixedPin">${evidence[selected].name} · Select testimony</div>${records}`)+btn('lounge','‹ Interviews');
 }
 function connect(i){
   const rule=rules[selected];
   if(questions[i].requires===selected){
     note='That explains a secret, but it does not contradict the account of the missing shipment.';
     draw();return;
   }
   if(!rule||!rule[0].includes(i)||!rule[0].every(asked)){
     note='That pairing leaves a gap. Does the object test a specific claim about place, time or identity?';draw();return;
   }
   const duplicate=c.links.includes(selected);
   if(!duplicate)c.links.push(selected);
   sound.play('thread');
   drawer='thread';
   note=(duplicate?'Already recorded. ':'')+rule[1];
   c.lastPair=[selected,i];draw();
 }
 function report(){
   const group=(id,title,options)=>`<fieldset><legend>${title}</legend>${options.map((opt,i)=>`<label><input type="radio" name="${id}" value="${i}" required>${opt}</label>`).join('')}</fieldset>`;
   return `<form class="paper">${head('Restricted · Final report','The accusation')}
    ${group('suspect','Who moved the packages?',people.map(p=>p[0]))}
    ${group('proof','Strongest conclusion',['His nervous behaviour during questioning.','The contradictions and his knowledge of undisclosed package details.','The access card alone.'])}
    <button class="primary" type="submit">Submit report</button></form>`;
 }
 function content(){
   const agent=escapeText(player.name||'01');
   if(drawer==='file')return file();
   if(drawer==='hint')return head('Field support','Hint')+'<p>'+hintText()+'</p>'+btn('hint','Another hint')+next('back','Return');
   if(drawer==='thread'){
     const [item,q]=c.lastPair;
     return head('Confirmed · '+c.links.length+'/3','Connection')+`<div class="thread">${art(item)}<i></i>${portrait(questions[q].face)}</div><p>${questions[q].reply}</p><p>${note}</p>`+next(c.links.length===3?'pattern':'back','Continue');
   }
   switch(c.stage){
    case 'dispatch':return head('02 / Encrypted transmission','The Perfect Lie')+`<div class="letter"><p>Agent ${agent},</p><p>Five classified packages have vanished from Blackwood Manor.</p><p>Three suspects. Three stories. One perfect lie.</p><p>Someone believes they are smarter than you.</p><p>I suggest you prove them wrong.</p><p>Remember: people can lie. Evidence cannot.</p><p>— The Architect</p></div>`+next('manor','Travel to Blackwood');
    case 'manor':return `<div class="estate"></div>${head('December 24, 2026 · 23:40','Blackwood Manor')}<p>Five packages reported missing. No signs of forced entry. Three people inside.</p>`+next('study','Enter study');
    case 'study':return study();
    case 'object':return head('Case File · '+c.found.length+'/6','Evidence recorded')+objectDetails(c.item)+next('study','Return to study');
    case 'lounge':return `<div class="fire"></div>`+head('Required statements · '+count()+'/10','The lounge')+peopleList()+(count()===10?next('board','Evidence board'):'')+btn('study','‹ Revisit study');
    case 'talk':return interview();
    case 'board':return board();
    case 'pattern':return head('The pattern is clear',"Victor's story is falling apart.")+recap()+'<p>His alibi is false. That alone cannot establish that he moved the packages.</p>'+next('signal','Answer transmission');
    case 'signal':return head('Encrypted transmission','The Architect')+`<p>You've found the contradictions.</p><p>But knowing someone is lying and proving what they did are two very different things.</p><p>Make him reveal something he shouldn't know.</p>`+next('trap','Face Victor');
    case 'trap':return says(8,"We've been over this, Agent. I never saw those packages.")+tactics.map(([line],i)=>btn('try:'+i,line,'choice')).join('');
    case 'retry':return says(c.attempt?10:9,tactics[c.attempt][1])+'<p>He still hasn’t admitted seeing the contents.</p>'+next('trap','Try again');
    case 'slip':return says(11,tactics[2][1])+'<div class="pause"><p>Victor suddenly stops speaking.</p>'+next('montage','How could you possibly know that?')+'</div>';
    case 'montage':return head('The Perfect Lie','Trap successful')+`<div class="sequence">${['The damaged tread matches.','His card entered at 23:32.','No tracks to the shed.','The crate was opaque. Only the count was disclosed.','Victor hesitates. He knew the ribbon colours and which package had none.'].map((s,i)=>`<div style="--delay:${i*.45}s">${i===4?portrait(13):art(i)}${s}</div>`).join('')}</div>`+next('report','File accusation');
    case 'report':return report();
    case 'confess':return says(12,'Well played, Agent.\n\nI was wondering how long it would take you.\n\nThe packages were never stolen.\n\nThe Architect instructed me to move them.\n\nThis entire investigation was a test.\n\nAnd you passed.')+'<p>Victor smiles and begins to applaud.</p>'+next('challenge','Continue');
    case 'challenge':return says(15,"You're clever. I'll give you that.\n\nBut the next challenge won't be solved with clever words.\n\nLet's see how well you fight.")+pass+next('done','Accept Arena Pass');
    case 'done':return head('Case closed','Master of Deduction')+pass+`<div class="prize">${earned?'+100 XP':'Rewards recorded'}<br>Inventory acquired: Arena Pass<br>New mission unlocked:<br>03 — The Tournament</div>`+next('exit','Mission control')+btn('restart','Replay case');
   }
 }
 function hintKey(){
   return ({talk:'lounge',object:'study',retry:'trap',signal:'trap',pattern:'trap',dispatch:'study',manor:'study'})[c.stage]||c.stage;
 }
 function hintText(){
   const key=hintKey(),set=hints[key];
   return set[Math.min(c.help[key]-1,set.length-1)];
 }
 function draw(animate=false){
   clearInterval(timer);save();
   const required=sheets();
   if(required.length){
     const request=++pending;
     // Keep the previous frame visible during a slow transfer.
     if(!root.firstElementChild)root.innerHTML='<div class="casebody">'+head('Blackwood Manor','The Perfect Lie')+'</div>';
     for(const child of root.children)child.inert=true;
     const status=document.createElement('div');
     status.className='case-loading';
     status.innerHTML='<span role="status">Loading case artwork…</span>'+btn('exit','Exit');
     root.append(status);
     Promise.all(required.map(preload)).then(()=>{
       if(request!==pending||!root.open)return;
       if(sheets().length){
         status.innerHTML='<span role="alert">Artwork unavailable</span>'+btn('reload-art','Retry')+btn('exit','Exit');
         return;
       }
       draw(animate);
     });
     return;
   }
   if(c.stage==='study')preload('proof');
   if(c.stage==='object'&&ready())preload('cast');
   sound.ambient(c.stage==='slip'?'quiet':c.complete?'permission':'manor');
   const controls=drawer?btn('back','‹ Back')+(drawer==='thread'?btn('file','Case File'):btn('back','Close ×')):
     btn('exit','‹ Exit')+btn('file','Case File')+(hints[hintKey()]?btn('hint','Hint'):'');
   root.dataset.stage=c.stage;
   root.innerHTML=`<div class="casebar">${controls}<button data-case="mute" aria-label="${player.muted?'Enable':'Mute'} sound">${icon(player.muted?'mute':'sound')}</button></div>
    <div class="casebody" tabindex="-1">${note&&!drawer?`<p role="status">${note}</p>`:''}${content()}</div>`;
   root.scrollTop=0;
   root.querySelector('.casebody').focus({preventScroll:true});
   const line=root.querySelector('.line');
   if(line&&animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
     const full=line.textContent;
     line.dataset.full=full;line.ariaLabel=full;line.textContent='';
     let n=0;
     timer=setInterval(()=>{
       line.textContent=full.slice(0,++n);
       if(n>=full.length)clearInterval(timer);
     },18);
   }
 }
 function start(){
   if(!player.completed.includes('signal'))return;
   c=player.investigation??=freshCase();
   // Avoid sharing a slow connection between the first two full-size scenes.
   preload('world').then(()=>{
     if(root.open&&['dispatch','manor'].includes(c.stage))preload('study');
   });
   c.active=true;drawer='';selected=null;note='';earned=false;
   root.showModal();document.body.classList.add('in-case');draw();
 }
 function exit(){
   pending++;images.clear();
   clearInterval(timer);clearTimeout(medalTimer);c.active=false;save();
   root.close();root.replaceChildren();document.body.classList.remove('in-case');
   sound.ambient('menu');render();$('.hero button').focus({preventScroll:true});
 }
 function go(id){
   const [key,value]=id.split(':'),i=Number(value);
   let stage=key, animate=true;
   note='';
   switch(key){
    case 'reload-art':root.querySelector('.case-loading')?.remove();draw();return;
    case 'exit':exit();return;
    case 'mute':player.muted=!player.muted;save();render();sound.activate();
      root.querySelector('[data-case=mute]').innerHTML=icon(player.muted?'mute':'sound');
      root.querySelector('[data-case=mute]').ariaLabel=player.muted?'Enable sound':'Mute sound';return;
    case 'read':{
      clearInterval(timer);
      const line=root.querySelector('.line');
      if(line.dataset.full)line.textContent=line.dataset.full;
      return;
    }
    case 'hint':case 'file':
      if(!drawer)priorFocus=root.scrollTop;
      drawer=key;
      if(key==='hint'){const k=hintKey();c.help[k]=(c.help[k]||0)+1;}
      draw();return;
    case 'back':{
      const restore=drawer!=='thread';
      drawer='';if(!restore)selected=null;
      draw();if(restore)root.scrollTop=priorFocus;return;
    }
    case 'inspect':
      c.item=i;stage='object';
      if(!found(i)){c.found.push(evidence[i].id);sound.play('find');}
      break;
    case 'study':
      if(drawer==='file'&&!['object','study','lounge'].includes(c.stage))c.resume=c.stage;
      break;
    case 'resume':stage=c.resume;delete c.resume;break;
    case 'lounge':if(!ready())return;delete c.resume;break;
    case 'talk':c.person=i;c.answer=null;sound.play('voice');break;
    case 'ask':
      if(questions[i].requires!==undefined&&!found(questions[i].requires))return;
      c.answer=i;stage='talk';animate=!asked(i);
      if(animate)c.asked.push(i);
      sound.play('voice');break;
    case 'board':if(count()!==10)return;break;
    case 'pick':selected=i;draw();root.querySelector('.fixedPin').scrollIntoView({block:'center'});return;
    case 'pair':connect(i);return;
    case 'pattern':if(c.links.length!==3)return;break;
    case 'try':
      c.attempt=i;if(!c.tries.includes(i))c.tries.push(i);
      stage=i===2?'slip':'retry';break;
    case 'montage':c.trap=true;sound.play('reveal');break;
    case 'done':
      if(!c.complete){
        earned=completeInvestigation();
        sound.play('complete');
        if(earned)medalTimer=setTimeout(()=>sound.play('medal'),950);
      }
      break;
    case 'restart':clearTimeout(medalTimer);c=player.investigation=freshCase();stage='dispatch';earned=false;break;
   }
   c.stage=stage;drawer='';selected=null;draw(animate);
 }
 root.addEventListener('click',e=>{
   const button=e.target.closest('[data-case]');
   if(!button)return;
   sound.activate();
   if(c.stage!=='slip'&&button.dataset.case!=='mute')sound.play('tap');
   go(button.dataset.case);
 });
 root.addEventListener('cancel',e=>{e.preventDefault();go(drawer&&!root.querySelector('.case-loading')?'back':'exit');});
 root.addEventListener('submit',e=>{
   e.preventDefault();
   const values=new FormData(e.target);
   if(values.get('suspect')==='2'&&values.get('proof')==='1'&&c.trap){
     c.report=true;sound.play('reveal');go('confess');
   }else{
     note='Recheck the file. Who knew something the public record could never tell them?';
     draw();
   }
 });
 return {start};
})();
if(player.investigation?.active)investigation.start();

