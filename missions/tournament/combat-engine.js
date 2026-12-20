Frost.Duel=class{
 constructor(round,{assist=false,training=false,emit=()=>{}}={}){
   this.round=round;this.spec=Frost.rivals[round];this.training=training;this.assist=assist;
   this.fx=emit;
   const body=(x,hp,dir)=>({x,hp,dir,energy:Frost.fighter.energy,state:'idle',age:0,walk:0,flash:0,evade:0,turn:0});
   this.hero=body(205,Frost.fighter.hp,1);
   this.enemy=body(595,this.spec.hp,-1);
   this.held=new Set();this.shots=[];this.mode='fight';
   this.phase=false;this.awake=0;this.focus=0;this.lesson=0;
   this.counter=0;this.combo=0;this.link=0;this.buffer=0;this.freeze=0;
   this.time=0;this.clock=0;this.notice='';this.ttl=0;
 }
 get distance(){return this.enemy.x-this.hero.x}
 get cost(){return Frost.moves[this.awake?4:3].cost}
 get warning(){
   const e=this.enemy;
   if(e.state!=='wind')return '';
   return e.kind==='special'?this.spec.special:e.kind==='heavy'?'Heavy strike':'Fast strike';
 }
 set(f,state){f.state=state;f.age=0}
 say(text,time=1){this.notice=text;this.ttl=time}
 change(mode){this.mode=mode;this.clock=0;this.release();this.fx('mode',mode)}
 release(){
   this.held.clear();this.buffer=0;this.auto=false;this.hold=0;
   if(['charge','guard'].includes(this.hero.state))this.set(this.hero,'idle');
 }
 up(key){
   this.held.delete(key);
   if(['charge','guard'].includes(key)&&this.hero.state===key)this.set(this.hero,'idle');
 }
 down(key){
   if(this.held.has(key))return;
   this.held.add(key);
   const p=this.hero;
   if(this.mode==='intro'){if(key==='auto')this.auto=true;return}
   if(this.mode==='showdown'&&key==='special'){
     p.energy=25;this.beginClash(true);return;
   }
   if(this.mode==='clash'){
     if(key==='power'&&this.clock-this.lastTap>=.17){this.force+=.34;this.lastTap=this.clock}
     return;
   }
   if(this.mode!=='fight')return;
   if(this.training&&((key==='special'&&this.lesson!==5)||(key==='attack'&&this.lesson>=3)))return;
   if(key==='awaken'&&this.phase&&!this.awake&&this.focus>=100){
     this.awake=Frost.fighter.awaken;this.focus=0;this.fx('ascend');return;
   }
   if(p.state==='attack'){
     if(key==='guard'&&p.age>p.action.start){this.set(p,'guard');this.buffer=0;return}
     if(key==='attack'&&p.move<2){
       // Ignore premature taps. Queue one follow-up from the impact frame.
       if(p.spent&&!this.buffer)this.buffer=p.action.end-p.age+2*Frost.step;
     }
     return;
   }
   if(['hurt','dodge'].includes(p.state))return;
   if(key==='dodge'&&p.evade<=0){
     this.set(p,'dodge');p.evade=Frost.fighter.cooldown;this.fx('dodge');
   }
   if(key==='attack'||key==='special'){
     if(key==='special'&&p.energy<this.cost){this.say('Need '+this.cost+' energy');return}
     this.startMove(key==='attack'?(this.link>0?this.combo%3:0):this.awake?4:3);
   }
 }
 startMove(index){
   const p=this.hero;
   p.move=index;p.action=Frost.moves[index];p.spent=false;
   p.bonus=this.counter>0;this.counter=0;this.buffer=0;
   if(p.action.cost){p.energy-=p.action.cost;this.say(p.action.name);this.fx(index===4?'aurora':'frost')}
   else this.fx('swing');
   this.held.delete('charge');this.set(p,'attack');
 }
 energy(n){this.hero.energy=Math.min(100,this.hero.energy+n*(this.awake?1.5:1))}
 incoming(amount,heavy=false){
   const p=this.hero,e=this.enemy;
   if(p.state==='hurt')return;
   const dodge=p.state==='dodge',guard=p.state==='guard';
   const perfect=(guard||dodge)&&p.age<=Frost.fighter.perfect+(this.assist?.11:0);
   if(dodge||guard){
     this.energy(perfect?12:6);this.fx(dodge?'dodge':'block');
     if(perfect){
       this.say(dodge?'Perfect dodge':'Perfect guard',1.25);
       this.counter=1.38;
     }
     if(this.training&&this.lesson===3){this.lesson=4;p.energy=30;this.set(e,'idle')}
     if(dodge||perfect)return;
     amount*=heavy?.24:Frost.fighter.guard;
   }else{
     this.held.delete('charge');this.combo=this.link=this.buffer=0;
     this.set(p,'hurt');p.x-=heavy?32:6;p.flash=.14;this.fx('hit',p.x);
   }
   if(!this.training)p.hp=Math.max(0,p.hp-Math.max(1,Math.round(amount*(this.assist?.75:1))));
   if(!p.hp)this.change('lost');
 }
 hit(amount,push,kind){
   const e=this.enemy;
   if(e.state==='dodge')return;
   const guard=e.state==='guard',basic=kind==='basic';
   const scale=basic?this.spec.scale:this.spec.wave;
   const dealt=Math.max(1,Math.round(amount*scale*(guard?(basic?.18:.55):1)));
   if(!this.training)e.hp=Math.max(0,e.hp-dealt);
   if(!guard){
     e.flash=.16;
     if(e.state!=='wind'&&e.state!=='strike')e.x+=push;
     this.freeze=.052;
     this.fx('hit',e.x);
   }else this.fx('block');
   if(basic&&!guard){
     this.energy(4);this.combo=this.hero.move+1;this.link=.74;
     this.say(['Quick punch · Tap Attack','Roundhouse kick · Tap Attack','3 hits · Finishing strike'][this.combo-1],this.combo===3?1:.74);
     if(this.combo===3)this.fx('combo');
     if(this.training&&this.lesson===1)this.lesson=2;
     if(this.training&&this.lesson===2&&this.combo===3){this.lesson=3;this.set(e,'idle')}
   }
   if(this.training&&kind==='wave'&&this.lesson===5){this.change('trained');return}
   if(this.round===2&&!this.training){
     if(!this.phase&&e.hp<=90){
       e.hp=90;this.phase=true;this.resetField();this.change('intro');return;
     }
     if(this.phase&&e.hp<=40){
       e.hp=40;this.resetField();this.finalReady();return;
     }
   }
   if(!e.hp)this.change('won');
 }
 resetField(){
   this.shots=[];this.combo=this.link=this.counter=this.freeze=this.ttl=0;
   this.set(this.hero,'idle');this.set(this.enemy,'idle');
   this.hero.x=205;this.enemy.x=595;this.enemy.flash=0;
 }
 finalReady(){
   this.awake=Math.max(this.awake,6);this.hero.energy=100;
   this.enemy.energy=100;this.change('showdown');
 }
 fire(own,amount,kind){
   const f=own?this.hero:this.enemy;
   this.shots.push({own,amount,kind,x:f.x+f.dir*40,dir:f.dir,age:0});
   if(!own)this.fx('frost');
 }
 projectiles(dt){
   for(const s of this.shots){s.x+=s.dir*(s.kind==='quake'?305:398)*dt;s.age+=dt}
   const a=this.shots.find(s=>s.own),b=this.shots.find(s=>!s.own);
   if(a&&b&&Math.abs(a.x-b.x)<=38){
     this.shots=[];this.beginClash(false);return;
   }
   for(const s of [...this.shots]){
     const target=s.own?this.enemy:this.hero;
     if((target.x-s.x)*s.dir<=33){
       this.shots.splice(this.shots.indexOf(s),1);
       if(s.own)this.hit(s.amount,55,'wave');else this.incoming(s.amount,true);
       if(this.mode!=='fight')return;
     }
   }
 }
 beginClash(final){
   this.final=final;this.force=0;this.lastTap=-1;this.power=.5;
   this.set(this.hero,'idle');this.set(this.enemy,'idle');
   this.change('clash');this.fx('clash');
 }
 cinematic(dt){
   const p=this.hero;
   switch(this.mode){
   case 'intro':
     this.hold=this.auto||this.held.has('awaken')?this.hold+dt:0;
     if(this.hold>=2){this.change('ascend');this.fx('ascend')}
     break;
   case 'ascend':
     if(this.clock>=4.5){
       this.awake=Frost.fighter.awaken;p.hp=Math.min(120,p.hp+20);p.energy=100;
       this.say('True power awakened',1.7);this.change('fight');
     }
     break;
   case 'clash':
     if(this.held.has('power')&&this.clock-this.lastTap>.28)this.force+=dt;
     this.power=Math.min(1,Math.max(0,.5+(this.force-this.clock*(this.assist?.45:.64))*.19));
     if(Math.floor(this.clock*2)!==Math.floor((this.clock-dt)*2))this.fx('rise',Math.floor(this.clock*2));
     if(this.clock>=5){this.success=this.power>.5;this.change('impact');this.fx('impact')}
     break;
   case 'impact':
     if(this.clock<1)return;
     if(this.final&&this.success){this.enemy.hp=0;this.change('won');return}
     if(!this.success){
       p.hp=Math.max(1,p.hp-(this.assist?6:10));
       if(this.final){this.finalReady();return}
     }
     this.set(this.enemy,'recover');this.enemy.wait=1.35;this.change('fight');
     if(this.success)this.hit(62,55,'clash');
     break;
   }
 }
 control(dt){
   const p=this.hero,h=this.held,c=Frost.fighter;
   p.walk=0;
   if(p.state==='attack'){
     const a=p.action;
     if(!p.spent&&p.age>=a.start&&p.age<a.start+a.active){
       const damage=a.damage*(this.awake?1.5:1)*(p.bonus?1.65:1);
       if(a.cost){this.fire(true,damage,p.move===4?'aurora':'frost');p.spent=true}
       else if(this.distance<=a.reach+(p.bonus?55:0)){
         p.spent=true;this.hit(damage,a.push,'basic');
       }
     }
     if(p.age>=a.end){
       this.set(p,'idle');
       if(this.buffer>0)this.startMove(this.link>0?this.combo%3:0);
     }
     return;
   }
   if(p.state==='hurt'){if(p.age>.23)this.set(p,'idle');return}
   if(p.state==='dodge'){
     p.x+=(h.has('right')?1:-1)*222*dt;
     if(p.age>=c.dodge)this.set(p,'idle');return;
   }
   if(h.has('guard')){
     if(p.state!=='guard')this.set(p,'guard');
   }else if(h.has('charge')&&p.energy<100){
     if(p.state!=='charge'){this.set(p,'charge');this.fx('charge')}
     this.energy(c.charge*dt);
     if(this.training&&this.lesson===4&&p.energy>=70)this.lesson=5;
     if(p.energy>=100){h.delete('charge');this.set(p,'idle')}
   }else{
     if(p.state!=='idle')this.set(p,'idle');
     p.walk=Number(h.has('right'))-Number(h.has('left'));
     p.x+=p.walk*c.speed*(this.awake?1.2:1)*dt;
   }
 }
 bounds(){
   const p=this.hero,e=this.enemy;
   p.x=Math.max(120,Math.min(p.x,560));e.x=Math.max(240,Math.min(680,e.x));
   if(this.distance<120){
     if(p.walk===1){p.x=e.x-120}else{e.x=p.x+120}
   }
 }
 tick(){
   const dt=Frost.step;
   this.time+=dt;
   if(this.freeze>0){this.freeze-=dt;return}
   this.clock+=dt;
   if(this.mode!=='fight'){this.cinematic(dt);return}
   for(const f of [this.hero,this.enemy]){
     f.age+=dt;f.evade=Math.max(0,f.evade-dt);f.flash=Math.max(0,f.flash-dt);
   }
   for(const key of ['buffer','link','counter','ttl'])this[key]=Math.max(0,this[key]-dt);
   if(!this.link)this.combo=0;
   if(this.awake>0)this.awake=Math.max(0,this.awake-dt);
   else if(this.phase)this.focus=Math.min(100,this.focus+dt*6);
   this.control(dt);this.bounds();
   if(this.mode!=='fight')return;
   if(this.training&&this.lesson===0&&this.distance<=150)this.lesson=1;
   if(!this.training)this.enemy.energy=Math.min(100,this.enemy.energy+dt*(this.phase?6:4));
   Frost.enemy(this,dt);this.bounds();
   if(this.mode==='fight')this.projectiles(dt);this.bounds();
 }
};


