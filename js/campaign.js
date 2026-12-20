const campaign = [
  ['Briefing','signal','A message from Northstar points to a missing delivery.'],
  ['Investigation','search','Compare witness statements and expose a carefully planted lie.'],
  ['Tournament','bolt','Read your rival’s stance and time your energy strikes.'],
  ['Training','gym','Match your lifts to the rhythm of the training signal.'],
  ['The Wilderness','mountain','Manage warmth and supplies on the crossing to the final beacon.'],
  ['Treasure hunt','gift','Combine the recovered clues to find your presents at home.']
];
const key = 'northstar.v1';
const fresh = () => ({completed:[], xp:0, inventory:[], achievements:[], muted:false, started:false, name:'', scene:'intro', line:0});
let player = fresh();
let persistent = true;
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved && ['completed','inventory','achievements'].every(k => Array.isArray(saved[k]))
      && saved.completed.every((id,i)=>id===campaign[i]?.[1])) Object.assign(player,saved);
} catch { persistent=false; }

function save() {
  try { localStorage.setItem(key,JSON.stringify(player)); persistent=true; }
  catch { persistent=false; }
}

function completeBriefing(){
  if(player.completed.length) return false;
  player.completed.push(campaign[0][1]);
  player.xp+=100;
  if(!player.inventory.includes('Delivery Manifest')) player.inventory.push('Delivery Manifest');
  if(!player.achievements.includes('The Chosen Agent')) player.achievements.push('The Chosen Agent');
  player.scene='home';
  save();
  return true;
}
function completeInvestigation(){
  const c=player.investigation;
  if(!c?.report||!c.trap||!player.completed.includes('signal'))return false;
  const earned=player.completed.length===1;
  if(earned){
    player.completed.push(campaign[1][1]);player.xp+=100;
    if(!player.inventory.includes('Arena Pass'))player.inventory.push('Arena Pass');
    if(!player.achievements.includes('Master of Deduction'))player.achievements.push('Master of Deduction');
  }
  c.complete=true;save();return earned;
}
function completeTournament(){
  const run=player.tournamentReplay??player.tournament;
  if(!run||run.defeated.join()!=='kael,drakon,zenith'||!player.completed.includes('search'))return false;
  const earned=run===player.tournament&&player.completed.length===2;
  if(earned){
    player.completed.push(campaign[2][1]);player.xp+=100;
    if(!player.inventory.includes('Training Cadence'))player.inventory.push('Training Cadence');
    if(!player.achievements.includes('Champion of the Frost'))player.achievements.push('Champion of the Frost');
  }
  run.complete=true;save();return earned;
}
function completeTraining(run){
  if(run.completed!==3||!run.assessment||run.stage!=='terminal'||!player.completed.includes('bolt'))return false;
  const earned=run===player.training&&player.completed.length===3;
  if(earned){
    player.completed.push(campaign[3][1]);
    player.xp+=100;
    if(!player.inventory.includes('Trail Coordinates'))player.inventory.push('Trail Coordinates');
    if(!player.achievements.includes('No Pain, No Gain'))player.achievements.push('No Pain, No Gain');
  }
  run.complete=true;run.stage='award';save();return earned;
}
function completeWilderness(run){
 if(run.stage!=='final'||!run.chest||!run.arrival||run.point!==3||!player.completed.includes('gym'))return false;
 const earned=run===player.wild&&player.completed.length===4;
 if(earned){
   player.completed.push(campaign[4][1]);player.xp+=100;
   if(!player.inventory.includes('Cipher Wheel'))player.inventory.push('Cipher Wheel');
   if(!player.achievements.includes('Born Survivor'))player.achievements.push('Born Survivor');
 }
 run.stage='award';run.complete=true;save();return earned;
}

function completeTreasure(run){
 if(run!==player.hunt||player.completed.length!==5||run.count!==5||run.stage!=='recovered'||!run.solved)return false;
 player.completed.push(campaign[5][1]);player.xp+=100;
 if(!player.achievements.includes('Legendary Christmas Agent'))player.achievements.push('Legendary Christmas Agent');
 run.reward=true;save();return true;
}


