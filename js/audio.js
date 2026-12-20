const sound=(()=>{
 let ctx, master, loop, step=0, bed, ticks, mode='menu';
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
 function tone(hz,delay,length,volume,attack=.008,output=master){
   const start=ctx.currentTime+delay;
   const osc=ctx.createOscillator(), gain=ctx.createGain();
   osc.frequency.value=hz;
   gain.gain.setValueAtTime(0,start);
   gain.gain.linearRampToValueAtTime(volume,start+attack);
   gain.gain.exponentialRampToValueAtTime(.00001,start+length);
   osc.connect(gain).connect(output);
   osc.start(start);osc.stop(start+length);
 }
 function music(){
   if(document.hidden||player.muted||mode==='quiet')return;
   if(mode==='promise'||mode==='celebrate'){
     const key=(mode==='promise'?146.83:196)*[1,.75,.84,.667][step++%4];
     [1,1.005,1.5,2].forEach(r=>tone(key*r,0,6,.026,1.4,bed));
     [2,3,4,5,4,3].forEach((r,i)=>{
       tone(key*r,i*.75,2,.046,.015,bed);tone(key*r*2,i*.75,.36,.009,.006,bed);
     });return;
   }
   const track={desk:[98,.65],sealed:[123,1.15],polar:[131,.62],flurry:[110,1],fang:[87,1.35],gale:[98,2.1],hearth:[147,.72],facility:[82,1],strength:[110,2],speed0:[123,2],speed1:[147,2.4],speed2:[165,3],combo:[131,2.6],arena:[98,1],kael:[147,2],drakon:[87,1.5],zenith:[123,2.4],eclipse:[110,3]}[mode];
   if(track){
     const key=track[0]*[1,.89,.75,1.12][step++%4];
     tone(key/2,0,5,.048,.24,bed);
     for(let i=0;i<5*track[1];i++){
       const t=i/track[1];
       tone(key*[1,2,1.5,2.38,1.78,1.5,3,2][i%8],t,.54,.028,.012,bed);
       if(i%2===0)tone(72,t,.16,.075,.004,bed);
     }
     return;
   }
   if(mode==='manor'){
     const key=[73.42,87.31,110,82.41][step++%4];
     [1,2,3,4.76].forEach((ratio,i)=>tone(key*ratio,[0,.1,1.8,3.4][i],4,.045,.02,bed));
     return;
   }
   const root=[110,87.31,130.81,98][step++%4];
   [1,1.5,2.01].forEach(r=>tone(root*r,0,9,.047,1.8,bed));
   [4,6,8].forEach((r,i)=>tone(root*r,.7+i*1.25,4,.015,.08,bed));
 }
 function stop(){
   clearInterval(loop);clearInterval(ticks);loop=null;
   if(bed)bed.disconnect();
 }
 function ambient(next){
   if(mode===next)return;
   mode=next;stop();
   if(ctx&&!player.muted)activate();
 }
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
     if(document.hidden)return;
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
 function activate(){
   if(player.muted){
     stop();
     if(master)master.gain.value=0;
     return;
   }
   if(!window.AudioContext)return;
   if(!ctx){
     ctx=new AudioContext();
     master=ctx.createGain();master.connect(ctx.destination);
   }
   master.gain.value=1;
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});
   if(!loop&&mode!=='quiet'){
     bed=ctx.createGain();bed.connect(master);
     music();loop=setInterval(music,5200);
     if(winds[mode]||mode==='manor'||mode==='arena')winter();
   }
 }
 function play(id,value){
   if(!ctx||player.muted)return;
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
     cues[id].forEach((hz,i)=>tone(hz,i*.085,id==='turn'?.1:.46,.045,.009,bed||master));return;
   }
   if(id==='rise'){tone(196+value*49,0,.38,.04);return}
   if(['swing','hit','block','dodge','warn'].includes(id)){
     cues[id].forEach((hz,i)=>tone(hz,i*.04,.17,.052));return;
   }
   const [length,level]={type:[.042,.012],tap:[.25,.035],impact:[2.2,.15],link:[.42,.045]}[id]||[1.6,.062];
   cues[id].forEach((hz,i)=>tone(hz,i*.13,length,level));
 }
 return {activate,play,ambient};
})();
