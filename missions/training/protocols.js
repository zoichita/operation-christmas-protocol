// Time is active gameplay time in seconds. Nothing here reads the wall clock or storage.
Gym.Bench=class {
 constructor(index,assist=false){
   const set=Gym.sets[index],scale=assist?1.32:1;
   this.set=set;this.assist=assist;this.good=set.good*scale;this.perfect=set.perfect*scale;
   this.cycle=set.cycle*scale;this.stats={reps:0,attempts:0,perfect:0,score:0};
   this.stamina=100;this.streak=0;this.time=0;this.pos=0;this.lock=0;this.offset=0;
   this.message='Aim for the centre';this.comment='';this.result=null;
 }
 tick(dt){
   if(this.result)return;
   this.time+=dt;
   if(this.lock>0){
     this.lock=Math.max(0,this.lock-dt);
     if(this.lock)return;
     if(this.stats.reps===this.set.reps)this.result='pass';
     else if(!this.stamina)this.result='fail';
     this.offset=this.time;this.pos=0;
     return;
   }
   const progress=((this.time-this.offset)/this.cycle)%1;
   this.pos=1-Math.abs(2*progress-1);
 }
 input(){
   if(this.lock||this.result)return;
   const d=Math.abs(this.pos-.5)*2;
   this.grade=d<=this.perfect?0:d<=this.good?1:d<=this.good+.28?2:3;
   const [label,points,cost]=Gym.grades[this.grade];
   const s=this.stats;
   s.attempts++;s.score+=points;
   if(points)s.reps++;
   if(!this.grade)s.perfect++;
   this.streak=this.grade===0?this.streak+1:0;
   this.stamina=Math.max(0,this.stamina-Math.ceil(cost*(this.assist?.65:1)));
   this.message=label+(points?'  +'+points:'');
   this.comment=this.streak===3?"Someone's been taking their protein seriously.":
    this.grade===0&&s.perfect===1?'Clean rep. No ego lifting detected.':
    this.grade===3&&!this.missComment?'That was... an interesting interpretation of a repetition.':'';
   if(this.grade===3)this.missComment=true;
   this.duration=points?2.36:1.38;this.lock=this.duration;
   return ['perfect','lift','weak','weak'][this.grade];
 }
};
Gym.Reflex=class{
 constructor(assist=false,random=Math.random){
   this.assist=assist;this.random=random;this.phase=0;this.active=0;this.time=0;this.previous=-1;
   this.stats={spawned:0,hits:0,expired:0,wrong:0,decoys:0,combo:0,best:0,score:0,times:[]};
   this.threshold=assist?.6:.7;this.message='Find the ring';this.lock=0;this.target=null;
   this.begin();
 }
 begin(){
   const [,duration,count]=Gym.phases[this.phase];
   this.duration=duration;this.gap=false;this.elapsed=0;this.slots=[];
   const n=this.assist?[5,9,12][this.phase]:count;
   // Fixed slots reserve the full response window, including the last target.
   for(let i=0,at=0;i<n;i++){
     const kind=this.phase<2?'normal':['normal','gold','double'][i%3];
     const slot=this.phase<2?duration/n:({normal:1.28,gold:1.06,double:1.66})[kind]*(this.assist?1.25:1);
     this.slots.push({kind,at,life:slot-(this.assist?.09:.18),decoy:this.phase>0&&(this.assist?i%4===1:i%2===1||kind==='gold')});
     at+=slot;
   }
   this.tick(0);
 }
 tick(dt){
   if(this.result||this.gap)return;
   const step=Math.min(dt,this.duration-this.elapsed);
   this.elapsed+=step;this.active+=step;this.time+=step;this.lock=Math.max(0,this.lock-step);
   if(this.target&&this.elapsed>=this.target.end){
     this.target=null;this.stats.expired++;this.stats.combo=0;this.message='Time out';
   }
   if(this.elapsed>=this.duration){
     if(this.phase<2)this.gap=true;
     else this.result=this.stats.hits>=this.stats.spawned*this.threshold?'pass':'fail';
     return;
   }
   const slot=this.slots[0];
   if(slot&&this.elapsed>=slot.at){
     this.slots.shift();
     const index=(this.previous+1+Math.floor(this.random()*8))%9;
     this.previous=index;
     this.target={...slot,index,end:slot.at+slot.life,left:slot.kind==='double'?2:1,
       trap:slot.decoy?(index+1+Math.floor(this.random()*8))%9:-1};
     this.stats.spawned++;this.message=slot.kind==='double'?'Two strikes':'Strike';
   }
 }
 input(i){
   if(this.result||this.gap||this.lock)return;
   const t=this.target,s=this.stats;
   this.punch={at:this.time,move:i%4};
   if(!t||i!==t.index){
     const red=t?.trap===i;
     if(red){t.trap=-1;s.decoys++}
     s.wrong++;s.combo=0;s.score=Math.max(0,s.score-(red?100:25));
     this.lock=this.assist?.32:.55;this.message=red?'Decoy · −100':'Inactive · −25';
     return 'weak';
   }
   if(--t.left){this.message='One more';this.lock=.065;return 'pad'}
   const pts=({normal:100,gold:250,double:200})[t.kind]+Math.min(100,10*s.combo);
   s.hits++;s.score+=pts;s.best=Math.max(s.best,++s.combo);s.times.push(Math.round(1000*(this.elapsed-t.at)));
   this.message=({normal:'Direct hit',double:'Double hit',gold:'Gold strike'})[t.kind]+' +'+pts;
   if(s.combo%5===0)this.message+=' · Lightning combo';
   this.target=null;this.punch.gold=t.kind==='gold';
   return this.punch.gold?'perfect':'pad';
 }
};
Gym.Bag=class{
 constructor(round,assist=false){
   const [name,moves,watch,limit]=Gym.rounds[round];
   Object.assign(this,{round,name,moves,watch:watch*(assist?1.55:1),limit:limit*(assist?1.5:1),
     assist,time:0,progress:0,cue:0,inputs:0,queue:[],lock:0,message:'Watch the rhythm'});
 }
 get watching(){return this.time<this.watch}
 tick(dt){
   if(this.result)return;
   this.time+=dt;this.lock=Math.max(0,this.lock-dt);
   if(this.watching){
     this.cue=Math.min(this.moves.length-1,Math.floor(this.time/(this.watch*.78)*this.moves.length));
     return;
   }
   if(this.time>=this.watch+this.limit){this.result='timeout';this.message='Time’s up';return}
   if(this.cue!==-1){this.cue=-1;this.message='Your turn'}
   if(!this.lock&&this.queue.length)return this.strike(this.queue.shift());
 }
 input(move){
   if(this.watching||this.result)return;
   if(this.lock){if(this.queue.length<(this.assist?3:2))this.queue.push(move);return}
   return this.strike(move);
 }
 strike(move){
   this.lock=.22;this.inputs++;
   this.punch={at:this.time,move};
   if(move!==this.moves[this.progress]){
     this.message='Expected '+Gym.moves[this.moves[this.progress]]+' · You chose '+Gym.moves[move];
     this.result='wrong';return 'weak';
   }
   this.message=Gym.moves[move]+' · Connected';
   if(++this.progress===this.moves.length){
     this.result='pass';this.stats={moves:this.progress,score:this.progress*100+200,seconds:+(this.time-this.watch).toFixed(2)};
   }
   return 'box'+move;
 }
};
