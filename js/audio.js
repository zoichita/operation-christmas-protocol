const sound=(()=>{
 let ctx, master, bed, ticks, channel, mode='menu';
 const winds={polar:0.038,flurry:.078,fang:.1,gale:.19,hearth:.027};
 const cues={
   seal:[98,196,330],paper:[155,220],match:[392,494],turn:[980],stage:[392,494,587,784],ring:[587,740,880,1175],
   pulse0:[294],pulse1:[370],pulse2:[440],pulse3:[554],pulse4:[659],
   depart:[147,220,294,440],pack:[220,165],select:[587,880],step:[93,73],forge:[185,370,740],bearing:[987],trueNorth:[392,587,784],lost:[174,130],haven:[196,294,392,494],unlock:[110,220,165],cipher:[247,370,494,740,988],
   scan:[440,659,988],lift:[196,330],perfect:[659,988,1318],weak:[175,117],
   pad:[220,110],target:[697],limit:[165,247,330,494,660,988],report:[523,784,1046],
   box0:[247,165],box1:[196,123],box2:[165,98],box3:[131,262],
   cue0:[392],cue1:[494],cue2:[587],cue3:[784],
   swing:[165,98],hit:[85,53],block:[460,700],dodge:[550,330],combo:[392,587,784],
   charge:[220,330,440],frost:[587,392,110],aurora:[220,440,880,1760],ascend:[110,220,330,440,660,880],
   clash:[147,196,294],victory:[330,440,554,660,880],defeat:[294,220,147],warn:[370,247],gate:[98,196,294],
   tap:[740], type:[1320], link:[440,660,880], impact:[82,55],
   find:[523,784,1046], thread:[294,440,587], voice:[330,392], reveal:[73,147,220,294],
   complete:[220,330,440,554,660], medal:[880,1109,1320,1760]
 };
 function tone(hz,delay,length,volume,attack=.008,output=channel||fx){
   const start=ctx.currentTime+delay;
   const osc=ctx.createOscillator(), gain=ctx.createGain();
   osc.frequency.value=hz;
   gain.gain.setValueAtTime(0,start);
   gain.gain.linearRampToValueAtTime(volume,start+attack);
   gain.gain.exponentialRampToValueAtTime(.00001,start+length);
   osc.connect(gain).connect(output);
   osc.start(start);osc.stop(start+length);
 }
 const prefs={music:true,effects:true,musicLevel:53,effectsLevel:85};
 const storage='northstar.audio.v1';
 try{
   const saved=JSON.parse(localStorage.getItem(storage));
   for(const k in prefs)if(typeof saved?.[k]===typeof prefs[k])
     prefs[k]=typeof prefs[k]==='boolean'?saved[k]:Math.max(0,Math.min(100,saved[k]));
 }catch{}
 const aliases={kael:'arena',drakon:'arena',zenith:'arena',eclipse:'arena',facility:'gym',strength:'gym',speed0:'gym',speed1:'gym',speed2:'gym',combo:'gym',flurry:'polar',hearth:'polar',fang:'storm',gale:'storm'};
 const buses={},loaded=new Map();
 let musicBus,duck,fx,current,tail,pending,unlocked=false,hidden=document.hidden,pausedTrack;
 function mix(){
   if(!ctx)return;
   const now=ctx.currentTime;
   master.gain.value=player.muted||hidden?0:1;
   fx.gain.setTargetAtTime(prefs.effects?prefs.effectsLevel/100:0,now,.02);
   musicBus.gain.setTargetAtTime(prefs.music?prefs.musicLevel/100*.59:0,now,.03);
 }
 function dispose(track){
   if(!track)return;
   track.source.stop();track.source.disconnect();track.vol.disconnect();
 }
 function fade(seconds){
   if(!current)return;
   dispose(tail);tail=current;current=null;
   const prev=tail,now=ctx.currentTime,g=prev.vol.gain;
   const level=g.value;g.cancelScheduledValues(now);g.setValueAtTime(level,now);
   g.linearRampToValueAtTime(0,now+seconds);
   prev.source.onended=()=>{prev.source.disconnect();prev.vol.disconnect();if(tail===prev)tail=null};
   prev.source.stop(now+seconds);
 }
 function available(){return unlocked&&ctx&&!player.muted&&!hidden&&prefs.music&&mode!=='quiet'}
 function fetchTrack(id){
   if(loaded.has(id))return loaded.get(id);
   if(loaded.size>=2)loaded.delete(loaded.keys().next().value);
   const request=fetch(window.previewMusic?.[id]||'assets/music/'+id+'.mp3')
    .then(res=>{if(!res.ok)throw Error('Music unavailable');return res.arrayBuffer()})
    .then(raw=>ctx.decodeAudioData(raw));
   loaded.set(id,request);
   request.catch(()=>{if(loaded.get(id)===request)loaded.delete(id)});
   return request;
 }
 function sync(){
   const id=aliases[mode]||mode;
   if(!available()){
     pending=null;
     if(current)pausedTrack={id:current.id,offset:(ctx.currentTime-current.start)%current.source.buffer.duration};
     fade(.14);return;
   }
   if(id===current?.id){pending=null;return}
   if(pending===id||location.protocol==='file:'&&!window.previewMusic)return;
   pending=id;
   fetchTrack(id).then(buffer=>{
     if(pending!==id||!available()||current?.id===id)return;
     pending=null;
     const duration=id==='ascend'?.32:['wedding','letter','sweden','reveal','certificate'].includes(id)?2.1:.88;
     const now=ctx.currentTime,source=ctx.createBufferSource(),vol=ctx.createGain();
     source.buffer=buffer;source.loop=true;source.connect(vol).connect(duck);
     const offset=pausedTrack?.id===id?pausedTrack.offset:0;pausedTrack=null;
     fade(duration);
     vol.gain.setValueAtTime(0,now);vol.gain.linearRampToValueAtTime(1,now+duration);
     source.start(now,offset);current={source,vol,id,start:now-offset};
   }).catch(()=>{if(pending===id){pending=null;fade(.4)}});
 }
 function ambient(next){
   if(next===mode)return;
   mode=next;
   if(ctx)sync();
 }
 function preload(id){if(available()&&(location.protocol!=='file:'||window.previewMusic))fetchTrack(id)}
 function activate(){
   if(hidden)return;
   if(player.muted){mix();sync();return}
   if(!unlocked)return;
   try{
     if(!ctx){
       const Audio=window.AudioContext||window.webkitAudioContext;
       if(!Audio)return;
       ctx=new Audio();
       master=ctx.createGain();master.connect(ctx.destination);
       fx=ctx.createGain();fx.connect(master);
       musicBus=ctx.createGain();duck=ctx.createGain();duck.connect(musicBus).connect(master);
       for(const name of ['combat','interface','puzzle','award','cinematic','training']){
         buses[name]=ctx.createGain();buses[name].connect(fx);
       }
       bed=buses.cinematic;winter();
     }
     if(ctx.state!=='running')ctx.resume().catch(()=>{});
     mix();sync();
   }catch{}
 }
 function unlock(e){
   if(!e.isTrusted||e.target.closest?.('[data-step=silent]'))return;
   unlocked=true;
   if(!ctx||ctx.state!=='running'||(!current&&!pending))activate();
 }
 for(const type of ['pointerup','keydown','click'])document.addEventListener(type,unlock,true);
 function visibility(off){
   hidden=off;mix();
   if(off){if(ctx)ctx.suspend().catch(()=>{})}
   else if(unlocked)activate();
 }
 document.addEventListener('visibilitychange',()=>visibility(document.hidden));
 window.addEventListener('pagehide',()=>visibility(true));
 window.addEventListener('pageshow',()=>visibility(document.hidden));
 function settings(){
   return ['music','effects'].map(k=>{
     const title=k==='music'?'Music':'Sound effects';
     return '<div style="padding:8px 0;display:grid;grid-template-columns:1fr minmax(0,1fr);gap:12px;align-items:center"><label><input type="checkbox" data-mix="'+k+'" '+(prefs[k]?'checked':'')+'> '+title+'</label><input style="min-width:0;margin:0;width:100%;height:44px;accent-color:#e4bf79" aria-label="'+title+' volume" type="range" min="0" max="100" data-mix="'+k+'Level" value="'+prefs[k+'Level']+'"></div>';
   }).join('');
 }
 document.addEventListener('input',e=>{
   const k=e.target.dataset.mix;if(!Object.hasOwn(prefs,k))return;
   prefs[k]=e.target.type==='checkbox'?e.target.checked:+e.target.value;
   try{localStorage.setItem(storage,JSON.stringify(prefs))}catch{}
   activate();
 });


 function winter(){
   const buffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
   const data=buffer.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
   function noise(hz,level,duration){
     const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
     source.buffer=buffer;filter.type='bandpass';filter.frequency.value=hz;
     gain.gain.value=level;
     source.connect(filter).connect(gain).connect(bed);
     source.start();source.stop(ctx.currentTime+duration);
   }
   ticks=setInterval(()=>{
     if(hidden||player.muted||!prefs.effects||(!winds[mode]&&!['arena','manor'].includes(mode)))return;
     if(winds[mode]){
       noise(220+Math.random()*180,winds[mode],1);
       if(mode==='hearth')for(let i=0;i<4;i++)noise(500+Math.random()*2000,.04,.05*Math.random());
       return;
     }
     tone(940,0,.045,.01,.002,bed);
     noise(290+Math.random()*90,.055,1);
     for(let i=0;i<3;i++)noise(900+Math.random()*1800,.019,.01+Math.random()*.05);
   },1000);
 }
 function play(id,value){
   if(!ctx||player.muted||hidden||!prefs.effects)return;
   const combat=/^(hit|swing|block|dodge|charge|frost|combo|aurora|ascend|warn|clash|gate)$/;
   channel=combat.test(id)?buses.combat:/^(box|cue|weak|lift|target|pad|perfect|rise)/.test(id)?buses.training:
     /^(pulse|seal|match|turn|paper|stage|ring|find|thread)/.test(id)?buses.puzzle:
     /^(medal|complete|victory|unlock|limit)/.test(id)?buses.award:
     /^(tap|type|link|select)/.test(id)?buses.interface:buses.cinematic;
   if(/^(cue|box|target|warn|impact|medal|pulse|hit|lift|ascend)/.test(id)){
     const now=ctx.currentTime;
     duck.gain.cancelScheduledValues(now);
     duck.gain.setTargetAtTime(.42,now,.022);duck.gain.setTargetAtTime(1,now+.22,.15);
   }
   if(winds[mode]){
     if(id==='howl'){
       [340,410,460,440,392,330].forEach((hz,i)=>tone(hz,i*.23,.8,.046,.2,bed));return;
     }
     cues[id].forEach((hz,i)=>tone(hz,i*(id==='step'?.29:.11),['bearing','step','tap','select','pack'].includes(id)?.16:1.35,.052,.01,bed));return;
   }
   if(/^(box|cue|weak|lift|target|pad)/.test(id)){
     cues[id].forEach((hz,i)=>tone(hz,i*.045,.19,id==='target'?.018:.048));return;
   }
   if(id.startsWith('pulse')||['seal','paper','match','turn','stage','ring'].includes(id)){
     cues[id].forEach((hz,i)=>tone(hz,i*.085,id==='turn'?.1:.46,.045,.009,channel));return;
   }
   if(id==='rise'){tone(196+value*49,0,.38,.04);return}
   if(['swing','hit','block','dodge','warn'].includes(id)){
     cues[id].forEach((hz,i)=>tone(hz,i*.04,.17,.052));return;
   }
   const [length,level]={type:[.042,.012],tap:[.25,.035],impact:[2.2,.15],link:[.42,.045]}[id]||[1.6,.062];
   cues[id].forEach((hz,i)=>tone(hz,i*.13,length,level));
 }
 return {activate,play,ambient,preload,settings};
})();
