const Gym={
 stations:[
   ['Bench Press','Strength & Precision','Lift heavy. Time it right.','Time each press for the centre. Good and Perfect count. Watch your stamina. The weights are fictional game values.'],
   ['Lightning Strikes','Speed & Reflexes','Think fast. Strike faster.','Strike the lit pad before the ring runs out. ○ and ϟ need one tap. Hit 2 twice. Avoid × and dark pads. Wrong strikes briefly lock the machine.'],
   ['Heavy Bag','Memory & Coordination','Remember. Execute. Dominate.','The terminal turns your Training Cadence into five combinations. Watch the order, then repeat it from memory. Replay a sequence whenever you need.']
 ],
 intro:`Congratulations, Champion.

Three warriors defeated. One legendary transformation.

Very impressive.

Unfortunately, none of that counts as a gym session.

Welcome to Project: Limit Break.

Today we test your strength, your reflexes and your coordination.

And no... your Awakening Mode doesn't count as pre-workout.

Three challenges. No excuses.

— The Architect`,
 outro:`Stronger. Faster. Sharper.

Your training is complete.

Unfortunately, there are no gyms where you're going next.

No protein shakes.

No heated rooms.

And definitely no Wi-Fi.

Just you, the mountains and whatever you can find.

Your next destination has been uploaded.

Try not to freeze.

— The Architect`,
 sets:[
  {title:'Warm-up',weight:60,reps:3,cycle:2.2,good:.4,perfect:.18},
  {title:'Working Set',weight:100,reps:4,cycle:1.8,good:.32,perfect:.14},
  {title:'Limit Break',weight:120,reps:5,cycle:1.5,good:.26,perfect:.1}
 ],
 grades:[['Perfect rep',150,3],['Good rep',100,5],['Weak · Try again',0,8],['Miss · Try again',0,12]],
 phases:[['Warm-up',10,6],['Acceleration',15,11],['Lightning Mode',20,15]],
 moves:['Jab','Cross','Hook','Uppercut'],
 symbols:['→','↗','↶','↑'],
 rounds:[
   ['Basic Combination',[0,1,2],3,6],
   ['Precision',[1,0,3,2],4,7],
   ['Power Sequence',[2,1,0,0,3],5,8],
   ['Rapid Execution',[0,2,1,3,1,2],5,9],
   ['Limit Break Combo',[0,1,2,3,0,2,1],6,10]
 ],
 fresh:()=>({stage:'entry',active:true,authenticated:false,entered:false,completed:0,
   sets:[],spent:[],reflex:null,reflexFailures:[],rounds:[],misses:[],replays:0,
   retries:[0,0,0],assist:[false,false,false],best:[0,0,0],complete:false}),
 percent:(a,b)=>b?Math.min(100,Math.max(0,100*a/b)):0,
 sum:(arr,key)=>arr.reduce((s,row)=>s+row[key],0),
 rank:n=>n>=90?'S · Elite Athlete':n>=80?'A · Advanced Athlete':n>=70?'B · Strong Contender':'C · Mission Accomplished',
 report(s){
   const all=[...s.sets,...s.spent], total=Gym.sum(s.rounds,'moves');
   const values=[Gym.percent(Gym.sum(all,'reps'),Gym.sum(all,'attempts')),
     Gym.percent(Gym.sum(s.sets,'score'),1800),Gym.percent(s.reflex?.hits,s.reflex?.spawned),
     Gym.percent(total+Gym.sum(s.misses,'correct'),total+Gym.sum(s.misses,'inputs'))];
   const overall=Math.round(values.reduce((a,b)=>a+b)/4);
   return {values:values.map(Math.round),overall,rank:Gym.rank(overall)};
 }
};
