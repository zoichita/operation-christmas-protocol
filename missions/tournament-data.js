const Frost={
 step:1/60,
 fighter:{hp:120,energy:30,speed:178,charge:20,guard:.2,perfect:.27,dodge:.39,cooldown:1.05,awaken:25},
 moves:[
  {name:'Punch',pose:4,damage:8,start:.13,active:.12,end:.41,reach:158,push:6},
  {name:'Kick',pose:5,damage:10,start:.18,active:.14,end:.50,reach:176,push:13},
  {name:'Rising Strike',pose:6,damage:15,start:.24,active:.15,end:.76,reach:184,push:68},
  {name:'Frost Breaker',pose:11,damage:34,cost:50,start:.42,active:.25,end:1.14},
  {name:'Aurora Breaker',pose:11,damage:55,cost:75,start:.62,active:.36,end:1.33}
 ],
 rivals:[
  {id:'kael',name:'Kael',role:'The Frost Striker',hp:100,speed:162,tint:'#9adcf5',scale:.182,wave:.18,special:'Frost Rush',
   intro:"So you're the Architect's challenger?\n\nInteresting.\n\nTry to keep up.",
   outro:"Not bad.\n\nYou don't just react. You adapt.\n\nLet's see how you handle someone who doesn't need speed."},
  {id:'drakon',name:'Drakon',role:'The Iron Titan',hp:140,speed:88,tint:'#e68b43',scale:.165,wave:.235,special:"Titan's Wrath",
   intro:"The little frost warrior couldn't stop you?\n\nGood.\n\nI was getting bored.",
   outro:"Ha! Now that was a fight.\n\nYou've earned my respect.\n\nBut the Champion is something else entirely."},
  {id:'zenith',name:'Zenith',role:'The Arena Champion',hp:180,speed:126,tint:'#a87af0',scale:.15,wave:.16,special:'Eclipse Cannon',
   intro:"Speed. Strength. Technique.\n\nYou've demonstrated all three.\n\nBut you have yet to discover what lies within you.\n\nShow me your true power.",
   outro:"Extraordinary.\n\nYou didn't win because you were the strongest.\n\nYou won because you refused to stop.\n\nThe Architect chose well.\n\nBut power must be maintained through discipline.\n\nYour next challenge awaits."}
 ],
 drills:['Hold → to approach Kael.','Tap Attack in close range.','Land three hits. Tap Attack as each hit connects.','Hold Guard or dodge when Kael strikes.','Hold Charge until your energy reaches 70.','Tap Special to land Frost Breaker.'],
 transmission:`Your mind has proven to be a formidable weapon.

But intelligence alone will not carry you through what comes next.

Beyond these gates stand three warriors.

Each has mastered something you must learn.

Speed. Strength. Control.

Defeat them all.

And remember...

True power is not given. It is awakened.

— The Architect`
};

