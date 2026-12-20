Gym.Scene=class{
 constructor(root,images,station){
   this.root=root;this.images=images;this.station=station;
   this.canvas=root.querySelector('canvas');this.c=this.canvas.getContext('2d',{alpha:false});
   this.still=matchMedia('(prefers-reduced-motion: reduce)').matches;
   this.pads=[...root.querySelectorAll('.sensor')];
   this.slots=[...root.querySelectorAll('.sequence-slot')];
   this.resize();
 }
 resize(){
   const w=Math.max(this.canvas.clientWidth,1),h=Math.max(this.canvas.clientHeight,1);
   const ratio=Math.min(devicePixelRatio,2,1100/w,1100/h);
   this.canvas.width=w*ratio;this.canvas.height=h*ratio;
   this.w=640;this.h=h*640/w;
   this.c.setTransform(this.canvas.width/640,0,0,this.canvas.height/this.h,0,0);
 }
 text(cls,value){
   const el=this.root.querySelector('.'+cls);
   if(el.textContent!==String(value))el.textContent=value;
 }
 glow(x,y,r,color){
   const c=this.c,light=c.createRadialGradient(x,y,0,x,y,r);
   light.addColorStop(0,color);light.addColorStop(1,color+'00');
   c.fillStyle=light;c.fillRect(x-r,y-r,2*r,2*r);
 }
 sprite(id,n,size,x,y){
   const row=id==='bench'?2:3,cell=id==='bench'?512:418;
   this.c.drawImage(this.images[id],n%row*cell,Math.floor(n/row)*cell,cell,cell,x-size/2,y-size,size,size);
 }
 paint(g,ending=0){
   const c=this.c,h=this.h,dim=Math.max(640,h);
   c.drawImage(this.images.studio,(640-dim)/2,(h-dim)*.66,dim,dim);
   c.fillStyle='#06112752';c.fillRect(0,0,640,h);
   this.text('points',this.station===2?g.progress+' / '+g.moves.length:g.stats.score+' pts');
   this.text('response',g.message);
   if(this.station===0){
     this.text('detail',g.set.weight+' kg  ·  Rep '+g.stats.reps+'/'+g.set.reps);
     this.text('energy','Stamina '+g.stamina);
     this.text('banter',g.comment);
     this.root.querySelector('.needle').style.left=g.pos*100+'%';
     const locked=this.root.querySelector('.press');
     locked.disabled=!!g.lock||!!g.result;
     this.text('press',g.lock?'Recovery':'Press');
     const t=g.lock?1-g.lock/g.duration:0;
     const frames=g.grade<2?[0,1,3,2,3,1,5,5,5,0]:[0,1,3,4,3,4,1,0];
     const pose=frames[Math.floor(t*frames.length)]||0;
     if(!g.grade&&t>.49)this.glow(285,h*.3,h*.75,'#ffc451');
     const victory=g.set===Gym.sets[2]&&g.stats.reps===g.set.reps&&(t>.66||g.result==='pass');
     if(victory){
       const progress=this.still?1:g.result ? .55+ending*.65:(t-.66)*1.6;
       this.text('response','Limit Break · 12 / 12');
       this.glow(320,h*.36,h*.67,'#ffcb62');
       c.strokeStyle='#ffdc8c';c.lineWidth=3;
       for(let i=0;i<24;i++){
         const a=i*Math.PI/12,r=(.18+progress*.44)*Math.min(h,480);
         c.beginPath();c.moveTo(320+r*Math.cos(a),h*.43+r*Math.sin(a));
         c.lineTo(320+(r+21)*Math.cos(a),h*.43+(r+21)*Math.sin(a));c.stroke();
       }
     }
     this.sprite('bench',victory?5:pose,Math.min(600,h*.97),320,h*.98);
     return;
   }
   const bag=this.station===2,final=bag&&g.round===4&&g.result==='pass';
   const punch=g.punch,age=punch?g.time-punch.at+ending:10;
   let move=punch?.move;
   const watching=bag&&g.watching;
   if(watching)move=g.moves[g.cue];
   const strike=age<.17||watching||final&&ending<1.06;
   const pose=final?(ending<1.06?7:8):strike?move+1:age<.29?5:0;
   const size=Math.min(h*.93,bag?454:390),foot=h*.96;
   const x=bag?270:295,contact=x+size*.37;
   if(final){
     c.fillStyle='#dca23342';c.fillRect(0,0,640,h);
     this.glow(contact,h*.46,260,'#ffe182');
   }
   if(bag){
     const height=Math.min(1.05*h,size*1.3);
     const angle=this.still?0:Math.sin(age*10)*Math.exp(-age*3)*(final?.65:[.14,.28,.36,.21][move]||0);
     c.save();c.translate(contact+height*.09,0);c.rotate(-angle);
     c.drawImage(this.images.bag,-height*.163,0,height*.327,height);c.restore();
     this.text('detail',watching?'Memorise':'Execute');
     this.text('clock',Math.max(0,watching?g.watch-g.time:g.limit+g.watch-g.time).toFixed(1)+' s');
     this.slots.forEach((s,i)=>{
       const visible=watching||i<g.progress||g.assist&&i===g.progress;
       const name=Gym.moves[g.moves[i]];
       s.textContent=visible?name[0]:'?';
       s.className='sequence-slot '+(watching&&i===g.cue?'now':i<g.progress?'done':'');
     });
     if(watching)this.text('response',Gym.moves[move]);
     if(final)this.text('response','Limit Break achieved');
     if(g.assist&&!watching&&!g.result)this.text('response','Next · '+Gym.moves[g.moves[g.progress]]);
   }else{
     this.text('detail',g.stats.hits+' hits · '+g.stats.combo+' combo');
     this.text('clock',Math.max(0,45-g.active).toFixed(1)+' s');
     const target=g.target;
     this.pads.forEach((pad,i)=>{
       const live=target?.index===i,trap=target?.trap===i;
       const kind=live?target.kind:trap?'decoy':'off';
       const symbol=live?({normal:'○',gold:'ϟ',double:String(target.left)})[kind]:trap?'×':String(i+1);
       if(pad.dataset.type!==kind||pad.textContent!==symbol){
         pad.dataset.type=kind;pad.textContent=symbol;
         pad.ariaLabel='Pad '+(i+1)+' '+kind+(kind==='double'?' '+symbol+' remaining':'');
       }
       if(live||trap)pad.style.setProperty('--life',Math.max(0,(target.end-g.elapsed)/target.life)*360+'deg');
     });
     // The wall display echoes the illuminated keypad without covering its touch surface.
     const board=Math.min(size,(635-contact)/.64);
     c.fillStyle='#071525';c.fillRect(contact-6,h*.1,board*.64,board*.68);
     for(let i=0;i<9;i++){
       c.fillStyle=({normal:'#65e5b6',gold:'#ffd478',double:'#59c9ff',decoy:'#e47a83',off:'#39536d'})[this.pads[i].dataset.type];
       c.beginPath();c.arc(contact+board*(.09+i%3*.2),h*.1+board*(.14+Math.floor(i/3)*.2),board*.077,0,7);c.fill();
     }
   }
   this.sprite('boxer',pose,size,x+(move===3&&strike?size*.07:0),foot);
   if(strike&&!watching){
     const color=final?'#59c9ff':punch?.gold?'#ffd35a':'#9ae8ff';
     const y=foot-size*(move===3?.89:.77);
     this.glow(contact,y,size*(final?.3:.16),color);
     if(!this.still)for(let i=0;i<12;i++){
       c.fillStyle=color;c.fillRect(contact+Math.cos(i*2.4)*size*.15,y+Math.sin(i*2.4)*size*.15,5,4);
     }
   }
 }
};
