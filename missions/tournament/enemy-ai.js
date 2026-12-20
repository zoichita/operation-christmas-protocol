// AI reads the arena, never the input queue. A committed wind-up cannot be
// cancelled by mashing. Blocking or dodging earns a safe punish window.
Frost.enemy=function(g,dt){
 const e=g.enemy,r=g.round,dist=g.distance,fast=g.phase?1.19:1;
 const move=s=>{e.x+=s*g.spec.speed*fast*dt;e.walk=-s};
 e.walk=0;
 function wind(kind){
   const special=kind==='special',heavy=kind==='heavy';
   if(special)e.energy-=50;
   e.kind=kind;
   e.delay=(special?1.38:heavy?1.14:.79)/fast+(g.assist?.24:0);
   e.hits=0;g.set(e,'wind');g.fx('warn');
 }
 function recover(){
   e.wait=(r===1?1.65:1.04)/fast+(g.assist?.4:0);
   g.set(e,'recover');
 }
 switch(e.state){
 case 'wind':
   if(e.age>=e.delay)g.set(e,'strike');
   return;
 case 'strike':{
   const power=e.kind==='special',rush=power&&r===0,heavy=e.kind==='heavy';
   if(power&&!rush){
     if(!e.hits++){g.fire(false,r===1?24:21,r===1?'quake':'eclipse')}
     if(e.age>.43)recover();
     return;
   }
   if(rush&&e.age<.33){move(-6);return}
   const age=e.age-(rush?.33:0),times=rush?3:r===0&&e.kind==='fast'?2:1;
   if(e.hits<times&&age>=e.hits*.15){
     e.hits++;
     if(dist<=(heavy?187:164))g.incoming(rush?6:heavy?19:r===0?6:11,heavy);
   }
   if(age>times*.15+.12)recover();
   return;
 }
 case 'recover':
   if(e.age<e.wait)return;
   e.turn++;
   if(g.training){g.set(e,'idle');return}
   if(e.turn%4===2&&e.energy<50)g.set(e,'charge');
   else if(r===0||r===2&&e.turn%2)g.set(e,'retreat');
   else g.set(e,'guard');
   return;
 case 'charge':
   e.energy=Math.min(100,e.energy+dt*26);
   if(e.age>1.08)g.set(e,'guard');
   return;
 case 'retreat':
   if(e.age<.85&&e.x<678)move(.94);
   else g.set(e,'guard');
   return;
 case 'guard':
   if(e.age>(r===1?1.2:.66)/fast)g.set(e,'idle');
   return;
 case 'dodge':
   if(e.age<.38)move(1.7);else g.set(e,'idle');
   return;
 }
 if(g.training&&g.lesson!==3)return;
 if(g.training&&e.age<1.1)return;
 if(e.age<.29)return;
 if(!g.training&&e.energy>=50&&e.turn>0){wind('special');return}
 if(!g.training&&r===2&&e.age>.38&&g.shots.some(s=>s.own&&s.age>.24)&&e.evade<=0){
   e.evade=6;g.set(e,'dodge');return;
 }
 if(dist>141){move(-1);return}
 wind(r===1||r===2&&e.turn%2===1?'heavy':'fast');
};
