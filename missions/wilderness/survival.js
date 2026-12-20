// All costs are applied by committed actions. No clocks or DOM state.
Frontier.Run=class{
 constructor(s){
   Object.assign(this,{stage:'intro',active:true,gear:[],stats:[100,100,100,100],found:[],qty:{},used:[],made:[],spent:[],
     tension:40,step:0,decisions:[],point:0,wrong:[0,0,0],retries:0,hints:0,assist:false},s);
 }
 get phase(){return Frontier.phases.findIndex(a=>a.includes(this.stage))}
 get capacity(){return this.gear.reduce((n,i)=>n+Frontier.gear[i][1],0)}
 toggle(i){
   if(this.stage!=='prep'||!Frontier.gear[i])return;
   if(this.gear.includes(i))this.gear=this.gear.filter(j=>j!==i);
   else if(this.capacity+Frontier.gear[i][1]<=Frontier.capacity)this.gear.push(i);
 }
 apply(delta){
   this.stats=this.stats.map((v,i)=>Math.max(0,Math.min(100,v+delta[i])));
   if(this.stats.includes(0))this.failure='Supplies depleted';
 }
 canUse(i){
   return !this.failure&&!this.arrival&&Frontier.effects[i]?.some((x,j)=>x&&this.stats[j]<100)&&
    (this.gear.includes(i)||this.made.includes(i)||this.qty[i]>0)&&!this.used.includes(i);
 }
 use(i){
   if(!this.canUse(i))return;
   this.apply(Frontier.effects[i]);this.used.push(i);if(i===16)this.qty[i]--;
   // Preserve the last safe waypoint without allowing consumable duplication.
   if(this.safe)this.safe=this.safe.map((v,j)=>Math.min(100,v+Frontier.effects[i][j]));
 }
 collect(i){
   const f=Frontier.finds[i-10];
   if(!f||this.stage!=='gather'||this.found.includes(i))return false;
   this.found.push(i);this.qty[i]=f[1]+Number(i===10&&this.gear.includes(7));return true;
 }
 get ready(){return this.found.length>=Frontier.minimum&&Frontier.required.every(i=>this.found.includes(i))}
 routeCost(i){
   const d=Frontier.routes[i][1].slice();if(i===0&&this.gear.includes(1))d[2]+=Frontier.discount;return d;
 }
 cross(i){
   if(this.stage!=='cross'||!this.ready||!Frontier.routes[i]||i===2&&!this.gear.includes(5))return;
   this.route=i;this.cost=this.routeCost(i);this.apply(this.cost);this.stage='travel';
 }
 rest(){
   if(this.stage!=='travel'||this.rested)return;
   const d=Frontier.camp.slice();this.reserve=this.gear.includes(0)?Frontier.fire:0;
   this.apply(d);this.qty[15]++;this.rested=true;this.stage='camp';
 }
 craft(i,slots){
   if(this.stage!=='craft'||!Frontier.recipes[i]||this.made.includes(17+i))return false;
   const need=Frontier.recipes[i][1].slice();
   if(i===2&&this.gear.includes(9)&&slots.includes(12))need[0]=12;
   if(slots.length!==need.length||!need.every(k=>slots.includes(k)&&this.qty[k]>0))return false;
   for(const k of need)this.qty[k]--;
   this.made.push(17+i);this.spent.push(need);return true;
 }
 choose(i){
   if(this.stage!=='wolf'||this.failure)return;
   const choice=Frontier.wolf[this.step]?.[i];if(!choice)return;
   const [,delta,msg,cost]=choice;
   this.decisions.push([this.step,i,delta<0]);this.feedback=msg;
   this.tension=Math.min(100,Math.max(0,this.tension+delta));
   if(cost)this.apply([0,0,-cost,0]);
   if(this.tension===100)this.failure='Retreat to the trailhead';
   if(delta<0&&++this.step===3)this.stage='clear';
 }
 get stormCost(){
   const d=Frontier.storm.slice();d[1]+=this.reserve||0;return d;
 }
 enterStorm(){
   if(this.stage!=='clear')return;
   this.apply(this.stormCost);this.stage='nav';
   this.base=this.stats.slice();this.safe=this.base.slice();
 }
 get heading(){
   const [,x,y]=Frontier.points[this.point], [,a,b]=Frontier.points[this.point+1];
   return (8+Math.round(Math.atan2(a-x,y-b)*4/Math.PI))%8;
 }
 costFor(ok){
   const d=(ok?Frontier.move:Frontier.miss).slice();
   if(ok&&this.made.includes(19))d[2]+=Frontier.staff;
   return !ok&&this.assist?d.map(x=>Math.ceil(x*Frontier.assistFactor)):d;
 }
 navigate(i){
   if(this.stage!=='nav'||this.failure||!Frontier.dirs[i])return;
   const ok=i===this.heading;
   this.apply(this.costFor(ok));
   if(!ok)this.wrong[this.point]++;
   if(this.failure||!ok)return false;
   this.point++;this.safe=this.stats.slice();
   if(this.point===3){this.arrival=this.stats.slice();this.stage='outpost'}
   return true;
 }
 recover(restart){
   if(!this.failure)return;
   this.retries++;delete this.failure;
   if(this.stage==='wolf'){this.step=0;this.tension=40;this.feedback='Try a different route.'}
   else{
     if(restart)this.point=0;
     this.stats=(restart?this.base:this.safe).map(n=>Math.max(40,n));this.safe=this.stats.slice();
   }
 }
 report(){
   const pct=(n,d)=>d?Math.min(100,100*n/d):0;
   const values=[pct(this.found.length,7),pct(this.made.length,3),pct(this.wrong.filter((v,i)=>i<this.point&&!v).length,3),pct(this.decisions.filter(a=>a[2]).length,this.decisions.length)];
   const overall=Math.round(values.reduce((a,b)=>a+b)/4);
   const i=overall>=90?0:overall>=80?1:overall>=70?2:3;
   return {values:values.map(Math.round),overall,rank:'SABC'[i]+' · '+Frontier.ranks[i]};
 }
};
