const wilderness=(()=>{
 const D=Frontier,root=$('#wild'),dir='assets/wilderness/',cache=new Map();
 let r,view,site,slots,recipe,route,turn,hint,note,detail,paused,epoch=0,earned,loading;
 const path=id=>id==='trail'?'assets/training/trail.svg':dir+id+(id==='wheel'?'.svg':'.webp');
 function load(id){
   if(!cache.has(id)){
     const img=new Image();img.src=path(id);
     const job=img.decode().then(()=>img,()=>{if(cache.get(id)===job)cache.delete(id);return null});
     cache.set(id,job);
   }
   return cache.get(id);
 }
 const btn=(id,label,style='',off=false)=>`<button data-w="${id}" class="${style}" ${off?'disabled':''}>${label}</button>`;
 const main=(id,label,off=false)=>btn(id,label,'primary',off);
 const title=(k,h)=>`<small>${k}</small><h2>${h}</h2>`;
 const line=s=>`<p>${s}</p>`;
 const art=(id,alt,cl='')=>`<img class="view ${cl}" src="${path(id)}" alt="${alt}">`;
 const badge=i=>`<i aria-hidden="true" style="background-image:url('${path('items')}');background-position:${i%5*25}% ${Math.floor(i/5)*100/3}%"></i>`;
 const name=i=>(i<10?D.gear[i]:i<17?D.finds[i-10]:D.recipes[i-17])[0];
 const cost=d=>d.map((v,i)=>v?(v>0?'+':'')+v+' '+D.stats[i]:'').filter(Boolean).join(' · ');
 const group=s=>`<div class="row">${s}</div>`;
 const back=()=>btn('close','‹ Back');
 const agent=()=>escapeText(player.name||'01');
 const siteArt=['pine','rocks','crate'];
 const area=()=>({intro:'departure',trail:'trail',story:'valley',prep:'gear',gather:siteArt[site]||'valley',cross:D.routes[route][2],travel:D.routes[r.route??0][2],camp:'camp',craft:'camp',wolf:'wolf',clear:'flag',nav:['storm','arch','tower'][r.point],outpost:'outpost',inside:'cabin',chest:'chest',wheel:'wheel',report:'cabin',final:'cabin',award:'wheel'})[r.stage];
 const location=()=>({prep:'Expedition Preparation',gather:'Whispering Pines',cross:'Frozen Crossing',travel:'Frozen Crossing',camp:'Abandoned Camp',craft:'Abandoned Camp',wolf:'White Fang',clear:'White Fang',nav:D.points[r.point][0]})[r.stage]||'Outpost 25';
 function hud(){
   return `<div class="hud">${r.stats.map((v,i)=>`<div class="${v<=15?'critical':v<30?'warning':''}">${D.stats[i]}<b>${v<=15?'!! ':v<30?'! ':''}${v}</b><meter min="0" max="100" value="${v}"></meter></div>`).join('')}</div>`+
    (Math.min(...r.stats)<30?line(Math.min(...r.stats)<=15?'Critical supply level · Check pack':'Low supplies · Check pack'):'');
 }
 function pack(){
   const items=[...r.gear,...r.made,...r.found];
   return title('Equipment · '+r.capacity+'/7','Backpack')+back()+
     items.map(i=>`<div class="item">${badge(i)}<div>${name(i)} ${i>=10&&i<17?'× '+r.qty[i]:''}<em>${i<10?D.gear[i][2]:i<17?D.finds[i-10][5]:D.recipes[i-17][2]}</em></div>${r.used.includes(i)?'Used':D.effects[i]?btn('use:'+i,'Use','',!r.canUse(i)):''}</div>`).join('')+
     line('Materials travel in a separate pouch. Only equipment counts towards capacity.')+back();
 }
 function prepare(){
   return title('01 / Pack smart. Travel light.','Expedition Preparation')+art('gear','Open expedition crate','strip')+
    `<div class="capacity">${r.capacity} / 7 slots · ${7-r.capacity} free ${btn('recommend','Recommended')}</div>`+
    D.gear.map(([n,w,u],i)=>btn('equip:'+i,badge(i)+`<span>${n}<em>${u}</em></span><b>${r.gear.includes(i)?'✓ ':''}${w}</b>`,'item '+(r.gear.includes(i)?'on':''),!r.gear.includes(i)&&w+r.capacity>7)).join('')+
    line('Tap again to remove. Departure locks the loadout. All survival values are fictional.')+main('depart','Confirm backpack · Depart');
 }
 function gather(){
   const missing=D.required.filter(i=>!r.found.includes(i)).map(name);
   const spots=D.finds.map((f,j)=>({...{i:j+10},f})).filter(o=>o.f[2]===site);
   const help=hint>1||site===2&&r.gear.includes(6);
   return title('02 / Everything has a purpose.','Whispering Pines')+
    line(r.found.length+' / 7 found · Need five'+(missing.length?' including '+missing.join(', '):r.ready?' · Ready to cross':''))+
    (site<0?art('valley','Whispering Pines under the aurora'):`<div class="search">${art(area(),D.sites[site])}${spots.map(({i,f})=>`<button class="hot ${r.found.includes(i)?'taken':help?'lit':''}" aria-label="Inspect ${name(i)}" style="left:${f[3]}%;top:${f[4]}%" data-w="find:${i}" ${r.found.includes(i)?'disabled':''}>${r.found.includes(i)?'✓':''}</button>`).join('')}</div>`+
    group(btn('hint','Hint')+btn('list','Search by name'))+
    (hint?line(['Look below the roots, on both sides.','Search the ground beside the clearing.','Check all three compartments.'][site]):''))+
    D.sites.map((s,i)=>btn('site:'+i,s+' · '+D.finds.filter((f,j)=>f[2]===i&&!r.found.includes(j+10)).length+' left',site===i?'on':'')).join('')+
    main('cross','Continue to the river',!r.ready);
 }
 function crossing(){
   return title('03 / Falling Snow','The Frozen Crossing')+art(area(),D.routes[route][0],'wide')+
    line('The river blocks your path. Choose a land route.'+(r.gear.includes(1)?' Compass saves 3 Energy on the bridge.':''))+
    D.routes.map(([n],i)=>btn('route:'+i,n+'<em>'+cost(r.routeCost(i))+(i===2?' · Rope required':'')+'</em>',i===route?'on':'',i===2&&!r.gear.includes(5))).join('')+
    main('commit','Take '+D.routes[route][0]);
 }
 function bench(){
   const [label,need,effect]=D.recipes[recipe];
   return title('04 / Abandoned Camp','Field workbench')+
    group(D.recipes.map(([n],i)=>btn('recipe:'+i,(r.made.includes(17+i)?'✓ ':'')+n,recipe===i?'on':'')).join(''))+
    line(effect)+line(need.map(name).join(' + ')+(recipe===2&&r.gear.includes(9)?' · Stones can replace Dry Wood':''))+
    group([0,1,2].map(j=>btn('remove:'+j,slots[j]?badge(slots[j])+'× '+name(slots[j]):'Slot '+(j+1),'slot',!slots[j])).join(''))+
    line('Tap material to add · tap slot to remove')+
    `<div class="materials">${r.found.filter(i=>i!==16).map(i=>btn('add:'+i,badge(i)+name(i)+' × '+r.qty[i],'',!r.qty[i]||slots.includes(i)||slots.length===3)).join('')}</div>`+
    main('make',r.made.includes(recipe+17)?'Already crafted':'Craft '+label,slots.length!==3||r.made.includes(recipe+17))+
    btn('wolf','Leave camp · Warmth Kit required','',!r.made.includes(17));
 }
 function encounter(){
   return title('05 / Not every battle is meant to be fought.','White Fang')+art('wolf','A white wolf at the fork in the trail','wide')+
    `<strong>Tension ${r.tension} / 100 · Step ${r.step+1}/3</strong><meter min="0" max="100" value="${r.tension}"></meter>`+
    line(r.feedback||D.messages[1].replace(/\s+/g,' '))+
    line(['Two paths divide ahead.','The side path is clear.','A red pennant marks the separate trail.'][r.step])+
    D.wolf[r.step].map(([n,d,m,e],i)=>btn('choice:'+i,n+'<em>'+(d>0?'+':'')+d+' tension'+(e?' · −'+e+' Energy':'')+'</em>',r.assist&&d<0?'on':'')).join('');
 }
 function map(){
   const xy=([n,x,y])=>[40+x*39,30+y*39];
   return `<svg class="local" viewBox="0 0 340 220" role="img" aria-label="North up. ${D.points.map(a=>a.join(' ')).join(', ')}">
   <defs><pattern id="grid05" width="39" height="39" x="1" y="30" patternUnits="userSpaceOnUse"><path d="M0 39V0H39" stroke="#90cdec" opacity=".3" fill="none"/></pattern></defs>
   <rect width="340" height="220" fill="url(#grid05)"/>
   <path d="M0 172Q100 202 130 154T340 140" stroke="#5888a7" stroke-width="8" fill="none"/>
   <path d="M12 98L50 35 74 71 86 55 115 98M250 187L295 131 330 187" stroke="#87adc1" fill="#243f52"/>
   <text x="311" y="22">N</text><path d="M316 29l-7 25 7-6 7 6Z" fill="#fff"/>
   <polyline points="${D.points.map(xy).join(' ')}" fill="none" stroke="#ffda90" stroke-dasharray="5 5" stroke-width="2"/>
   ${D.points.map((a,i)=>{const [x,y]=xy(a);return `<circle stroke="${r.point===i?'white':'none'}" stroke-width="2" cx="${x}" cy="${y}" r="${r.point===i?9:5}" fill="${r.point===i?'#65e5b6':'#ffda90'}"/><text x="${[102,29,214,129][i]}" y="${[210,96,95,21][i]}">${a[0]}</text>`}).join('')}</svg>`;
 }
 function navigate(){
   const h=(turn%8+8)%8,correct=r.heading;
   return title('06 / '+D.points[r.point][0],'Find '+D.points[r.point+1][0])+map()+
    line(D.points[r.point][3])+
    group(btn('left','↶ Left')+`<div class="dial"><b style="transform:rotate(${turn*45}deg)">↑</b>${D.dirs[h]} · ${h*45}°</div>`+btn('right','Right ↷'))+
    main('go','Confirm heading · '+D.dirs[h])+
    group(btn('hint','Hint')+(r.made.includes(18)&&!r.used.includes(18)?btn('marker','Trail Marker'):'')+(r.wrong[r.point]>=2?btn('assist','Assist '+(r.assist?'✓':'')):''))+
    (r.assist||hint>=3||r.marker===r.point?line('Bearing confirmed · '+D.dirs[correct]):hint?line(hint===1?'Read from the bright ring. North is up.':'Compare the horizontal and vertical steps.'): '')+
    (r.gear.includes(1)?line('Compass sector · '+[-1,0,1].map(n=>D.dirs[(correct+n+8)%8]).join(' / ')):'')+
    line('On course · '+cost(r.costFor(true)))+line('Off course · '+cost(r.costFor(false)));
 }
 function body(){
   if(view==='pause')return title('Expedition suspended','Paused')+main('resume','Resume')+btn('exit','Mission control')+btn('restart','Restart preparation');
   if(view==='restart')return title('Replace this expedition only','Start over?')+line('Campaign rewards remain intact. This run’s progress will be cleared.')+btn('new','Restart expedition')+btn('resume','Cancel');
   if(view==='bag')return pack();
   if(view==='map')return title('Trail Coordinates',location())+back()+(r.phase>=2?map()+line('Ring = current position. North up. Grid coordinates increase east and south.')+D.points.map(([n,x,y])=>line(n+' · '+x+', '+y)).join(''):art('trail','Trail Coordinates')+line('Facility → Pines → Crossing → Camp → White Fang → Whiteout → Outpost 25'))+back();
   if(r.failure)return title('Expedition recovery',r.failure)+line('Retreat to safety. Your campaign is secure.')+main('restore','Restore checkpoint')+btn('retry','Retry stage')+btn('bag','Review equipment')+(r.retries>=1?btn('assist','Assist Mode '+(r.assist?'✓':'')):'');
   if(view==='list')return title('Accessible search',D.sites[site])+D.finds.map((f,j)=>f[2]===site?btn('find:'+(10+j),f[0],'',r.found.includes(10+j)):'').join('')+back();
   if(view==='detail')return (detail>=17?'<div class="assembly">'+r.spent.at(-1).map(badge).join('')+'</div>':'')+title(detail<17?'Pouch · +'+r.qty[detail]:'Assembly complete',name(detail))+`<div class="closeup">${badge(detail)}</div>`+line(detail<17?D.finds[detail-10][5]:D.recipes[detail-17][2])+main('close',detail<17?'Keep searching':'Back to workbench')+btn('bag','Open backpack');
   switch(r.stage){
    case 'intro':return title('Mission 05 · The Wilderness','The Frozen Frontier')+art('departure','Agent leaving the mountain vault')+line('ADAPT. ENDURE. SURVIVE.')+main('activate','Activate Trail Coordinates')+btn('skip','Skip cinematic');
    case 'trail':return title('Trail Coordinates activated','Outpost 25')+art('trail','Expedition route')+line('Agent '+agent()+', destination confirmed.')+main('story','Read transmission')+btn('skip','Skip cinematic');
    case 'story':case 'final':return (r.stage==='story'?art('valley','Aurora Night','panorama'):'')+title('Agent '+agent()+' · Encrypted','The Architect')+`<p class="letter">${D.messages[r.stage==='story'?0:2]}</p>`+(r.stage==='story'?main('skip','Prepare expedition'):main('claim','Complete expedition'));
    case 'prep':return prepare();
    case 'gather':return gather();
    case 'cross':return crossing();
    case 'travel':return title('Route secured',D.routes[r.route][0])+art(area(),'Traversing the selected route','travel')+line(cost(r.cost))+main('rest','Enter abandoned camp');
    case 'camp':return title('04 / Recovery applied once','Abandoned Camp')+art('camp','Sheltered camp and lantern-lit workbench')+line('What you find is only as useful as what you make.')+line('+15 Warmth · +15 Energy · +10 Hydration · +1 Spare Cord'+(r.gear.includes(0)?' · 5 Warmth banked for storm entry':''))+main('craft','Open workbench');
    case 'craft':return bench();
    case 'wolf':return encounter();
    case 'clear':return title('Trail secured','White Fang')+art('flag','The wolf disappears beyond the red marker')+line("You managed to solve a problem without punching it. Personal growth. I'm impressed.")+line('Storm entry · '+cost(r.stormCost))+main('nav','Into the Whiteout');
    case 'nav':return r.surveyed===r.point?navigate():
     title('06 / Into the Whiteout',D.points[r.point][0])+
     '<div class="landmark">'+art(area(),D.points[r.point][0])+(r.point===0?'<svg class="scarf" viewBox="0 0 414 406" aria-hidden="true"><path fill="#8f192d" d="M170 195Q130 180 106 207T4 232L28 215 5 205Q65 229 99 196T170 195"/></svg>':'')+'</div>'+
     line('Trust your instincts. Verify your direction.')+main('survey','Take bearing · '+D.points[r.point+1][0]);
    case 'outpost':return title('Final waypoint reached','Outpost 25')+art('outpost','Warm light beyond the storm','travel')+line('The last safe haven. Arrival readings recorded.')+main('inside','Open cabin door');
    case 'inside':return title('Shelter reached · All stats restored','Outpost 25')+art('cabin','Fireplace and chest at the cabin table')+main('chest','Inspect classified chest');
    case 'chest':return title('Property of The Architect','Classified device')+art('chest','Engraved brass expedition chest')+line('Outpost 25 · Final expedition cache · Access authorised')+main('open','Open chest');
    case 'wheel':return title('Final decryption device acquired','Cipher Wheel')+art('wheel','Antique brass cipher rings','relic')+line('All required campaign artefacts recovered')+main('report','Expedition report');
    case 'report':{
      const a=r.report();
      return title('Expedition assessment · '+a.overall+'%',a.rank)+a.values.map((v,i)=>line(['Resourcefulness','Crafting','Navigation','Decision Making'][i]+' · '+v+'%')+`<meter min="0" max="100" value="${v}"></meter>`).join('')+
       line(D.routes[r.route][0]+' · '+r.found.length+' finds · '+r.made.length+' crafted · '+r.wrong.reduce((x,y)=>x+y)+' missed bearings · '+r.decisions.length+' decisions')+
       line('Arrival · '+r.arrival.map((v,i)=>D.stats[i]+' '+v).join(' / '))+line('Retries '+r.retries+' · Hints '+r.hints+' · Assist '+(r.assisted?'used':'off')+' · Used '+(r.used.map(name).join(', ')||'none'))+main('final','Final transmission');
    }
    case 'award':return title('Mission 05 complete','Born Survivor')+art('wheel','Cipher Wheel','relic')+line((earned?'+100 XP':'Rewards recorded')+' · '+player.xp+' / 600 XP')+line('Inventory acquired · Cipher Wheel')+line('Final mission unlocked · 06 — The Treasure Hunt')+main('exit','Mission control')+btn('replay','Replay expedition');
   }
 }
 function music(){
   sound.ambient(paused?'quiet':r.stage==='award'?'permission':r.stage==='wolf'?'fang':r.stage==='final'?'polar':['polar','flurry','gale','hearth'][r.phase]);
 }
 function saveRun(){r.weather=r.phase;save()}
 async function draw(cue='tap',keep=false){
   const id=++epoch,scroll=root.scrollTop;
   const scene=area(),needs=[scene];
   if(r.stage==='prep'||view==='bag'||view==='detail'||r.stage==='craft')needs.push('items');
   if(view==='map'&&r.phase<2)needs.push('trail');
   loading=true;
   root.querySelector('.pending')?.remove();
   root.insertAdjacentHTML('beforeend','<div class="pending" role="status">Reading trail…</div>');
   const assets=await Promise.all(needs.map(load));
   if(id!==epoch||!r)return;
   loading=false;
   if(!assets.every(Boolean)){
     root.querySelector('section')?.setAttribute('inert','');root.querySelector('.pending').innerHTML='Artwork unavailable '+btn('reload','Retry')+btn('exit','Exit');return;
   }
   const overlay=view||r.failure,active=r.locked&&!['report','final','award','wheel'].includes(r.stage);
   root.dataset.stage=r.stage;root.dataset.phase=r.phase;
   root.style.setProperty('--scene','url("'+assets[0].src+'")');
   root.classList.toggle('paused',paused);
   root.innerHTML=`<div class="climate"></div><section>
   <nav>${btn(paused?'resume':'pause',paused?'Resume':'Ⅱ Pause')}${active&&!paused?btn('bag','Pack')+btn('map','Map'):btn('exit','Exit')}${btn('mute',player.muted?'Sound off':'Sound on')}</nav>
   <header>${active?location()+' · ':''}${D.weather[r.phase]}</header>
   ${active?hud():''}<article tabindex="-1">${note&&!overlay?'<div role="status">'+note+'</div>':''}${body()}</article></section>`;
   root.querySelector('article').focus({preventScroll:true});root.scrollTop=keep?scroll:0;
   music();if(cue&&!paused)sound.play(cue);
   const next={intro:'trail',trail:'valley',story:'gear',prep:'valley',cross:area(),travel:'camp',camp:'items',craft:'wolf',wolf:'flag',clear:'storm',nav:['arch','tower','outpost'][r.point],outpost:'cabin',inside:'chest',chest:'wheel',wheel:'cabin'}[r.stage];
   if(next&&!paused)load(next);
 }
 function resetUI(){view='';paused=false;site=-1;slots=[];recipe=route=turn=hint=0;note='';earned=false}
 function start(){
   if(!player.completed.includes('gym')||!player.inventory.includes('Trail Coordinates')||root.open)return;
   const key=player.wildReplay?'wildReplay':'wild';
   r=player[key]=new D.Run(player[key]);r.active=true;resetUI();saveRun();
   root.showModal();document.body.classList.add('in-wild');draw('depart');
 }
 function exit(){
   ++epoch;r.active=false;saveRun();root.close();root.replaceChildren();root.removeAttribute('style');
   r=null;cache.clear();document.body.classList.remove('in-wild');sound.ambient('menu');render();$('.hero button').focus({preventScroll:true});
 }
 function pause(){
   if(!r||paused)return;
   paused=true;view='pause';sound.ambient('quiet');root.classList.add('paused');draw('');
 }
 const steps={activate:['intro','trail'],story:['trail','story'],depart:['prep','gather'],cross:['gather','cross'],craft:['camp','craft'],wolf:['craft','wolf'],nav:['clear','nav'],inside:['outpost','inside'],chest:['inside','chest'],open:['chest','wheel'],report:['wheel','report'],final:['report','final']};
 root.addEventListener('click',e=>{
   const b=e.target.closest('[data-w]');if(!b||!r||loading||!root.contains(b))return;
   const [key,arg]=b.dataset.w.split(':'),i=Number(arg);
   let cue='tap',keep=false;
   if(key==='exit'){exit();return}
   if(key==='pause'){pause();return}
   if(key==='mute'){player.muted=!player.muted;save();render();sound.activate();b.textContent=player.muted?'Sound off':'Sound on';return}
   sound.activate();note='';
   if(steps[key]){
     const [from,to]=steps[key];if(r.stage!==from)return;
     if(key==='activate')r.activated=true;
     if(key==='depart'){r.opened=true;r.locked=true;cue='step'}
     if(key==='cross'&&!r.ready)return;
     if(key==='wolf'){if(!r.made.includes(17))return;cue='howl'}
     if(key==='nav'){r.enterStorm();hint=0}
     if(key==='inside')r.stats.fill(100);
     if(key==='open'){r.chest=true;cue='cipher'}
     if(key==='chest')cue='unlock';
     r.stage=to;
   }else switch(key){
     case 'skip':r.activated=true;r.opened=true;r.stage='prep';break;
     case 'recommend':r.gear=D.recommended.slice();cue='select';keep=true;break;
     case 'equip':r.toggle(i);cue='select';keep=true;break;
     case 'site':site=i;hint=0;cue='step';break;
     case 'hint':hint++;r.hints++;break;
     case 'find':if(!r.collect(i))return;detail=i;view='detail';cue='find';break;
     case 'route':route=i;cue='select';break;
     case 'commit':r.cross(route);cue='step';break;
     case 'rest':r.rest();cue='haven';break;
     case 'recipe':recipe=i;slots=[];break;
     case 'add':if(slots.length<3&&!slots.includes(i)&&r.qty[i])slots.push(i);cue='select';keep=true;break;
     case 'remove':slots.splice(i,1);keep=true;break;
     case 'make':
       if(r.craft(recipe,slots)){detail=recipe+17;slots=[];view='detail';cue='forge'}
       else note='Recipe mismatch. Tap slots to remove materials. Nothing spent.';break;
     case 'choice':r.choose(i);cue=r.stage==='clear'?'trueNorth':'step';break;
     case 'left':case 'right':
       turn+=key==='left'?-1:1;
       root.querySelector('.dial b').style.transform='rotate('+turn*45+'deg)';
       const h=(turn%8+8)%8;
       root.querySelector('.dial').lastChild.textContent=D.dirs[h]+' · '+h*45+'°';
       root.querySelector('[data-w=go]').textContent='Confirm heading · '+D.dirs[h];sound.play('bearing');return;
     case 'go':
       if(r.navigate((turn%8+8)%8)){delete r.surveyed;note='Waypoint reached · '+D.points[r.point][0];turn=hint=0;cue=r.point===3?'haven':'trueNorth'}
       else{note='Off course · '+cost(r.costFor(false))+' · Check your map.';cue='lost'}break;
     case 'survey':r.surveyed=r.point;break;
     case 'marker':if(r.used.includes(18)||!r.made.includes(18))return;r.marker=r.point;r.used.push(18);r.hints++;break;
     case 'assist':r.assist=!r.assist;r.assisted=true;break;
     case 'restore':case 'retry':if(key==='retry')delete r.surveyed;r.recover(key==='retry');turn=hint=0;break;
     case 'list':case 'bag':case 'map':case 'restart':view=key;cue='pack';break;
     case 'use':r.use(i);cue='pack';keep=true;break;
     case 'resume':case 'close':view='';paused=false;break;
     case 'claim':
       earned=completeWilderness(r);
       if(r===player.wildReplay){delete player.wildReplay;r=player.wild;r.active=true}
       cue='complete';break;
     case 'replay':case 'new':
       r.active=false;r=player[player.completed.includes('mountain')?'wildReplay':'wild']=new D.Run();resetUI();break;
   }
   saveRun();draw(cue,keep);
 });
 root.addEventListener('cancel',e=>{e.preventDefault();if(!r)return;if(view){view='';paused=false;draw('')}else pause()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 window.addEventListener('pagehide',pause);
 return {start};
})();
if(player.wildReplay?.active||player.wild?.active)wilderness.start();
