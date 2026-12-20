const Frontier={
 messages:["Agent,\n\nIntelligence brought you through the investigation.\n\nStrength brought you through the arena.\n\nDiscipline brought you through the training facility.\n\nBut nature doesn't care about your achievements.\n\nA storm is approaching.\n\nYour destination is an abandoned shelter known as Outpost 25.\n\nReach it, recover the classified device and return alive.\n\nAnd before you ask...\n\nNo. There is no protein delivery service in the wilderness.\n\nGood luck.\n\n— The Architect","Before you start charging your energy...\n\nThis is not the Frost Arena.\n\nNot everything in the wilderness is your opponent.\n\nObserve. Think. Choose wisely.","You made it.\n\nFive challenges.\n\nFive artefacts.\n\nEvery test had a purpose.\n\nEvery victory brought you one step closer.\n\nYou now possess everything you need to complete this operation.\n\nBut your next mission is different.\n\nThere will be no arena.\n\nNo training facility.\n\nNo wilderness.\n\nThe final treasures are much closer than you think.\n\nLook beyond the screen.\n\nYour final mission awaits.\n\n— The Architect"],
 stats:['Health','Warmth','Energy','Hydration'],
 weather:['Aurora Night · −8°C','Falling Snow · −12°C','Whiteout · −22°C','After the Storm · −10°C'],
 phases:[['intro','trail','story','prep','gather'],['cross','travel','camp','craft','wolf','clear'],['nav'],['outpost','inside','chest','wheel','report','final','award']],
 gear:[
 ['Fire Starter',1,'Bank 5 Warmth for the storm'],
 ['Compass',1,'Bridge discount and bearing hints'],
 ['Energy Bars',1,'+30 Energy'],['Water Bottle',1,'+35 Hydration'],['First Aid Kit',2,'+35 Health'],
 ['Rope',2,'Maintenance trail access'],['Flashlight',1,'Lights up crate finds'],['Hatchet',2,'+1 Dry Wood'],
 ['Thermal Blanket',2,'+30 Warmth'],['Multi-tool',1,'Stones can replace wood for the staff']],
 recommended:[0,1,2,3,8,9],capacity:7,
 effects:{2:[0,0,30,0],3:[0,0,0,35],4:[35,0,0,0],8:[0,30,0,0],16:[0,0,20,10],17:[0,30,0,0]},
 sites:['Fallen Pine Tree','Rocky Clearing','Abandoned Supply Crate'],
 // name, yield, site, hotspot centre (%), use
 finds:[
 ['Dry Wood',2,0,28,73,'Split logs for a staff.'],
 ['Tinder',1,0,82,72,'Golden fibres for the warmth kit.'],
 ['Stones',2,1,21,75,'Smooth stone. Multi-tool substitute for wood.'],
 ['Branches',2,1,75,68,'Straight sticks for a marker or staff.'],
 ['Cloth',2,2,27,42,'Red wool for the kit and marker.'],
 ['Spare Cord',2,2,53,49,'A sturdy coil used in every recipe.'],
 ['Emergency Ration',1,2,78,56,'One meal · +20 Energy and +10 Hydration.']],
 required:[11,13,14,15],minimum:5,
 routes:[['Old Bridge',[0,-8,-12,-6],'bridge'],['Forest Detour',[0,-12,-22,-10],'detour'],['Maintenance Trail',[0,-6,-8,-4],'lift']],
 discount:3,camp:[0,15,15,10],fire:5,
 recipes:[['Emergency Warmth Kit',[14,15,11],'+30 Warmth · use from pack'],['Trail Marker',[13,14,15],'One directional hint'],['Expedition Staff',[10,13,15],'Save 2 Energy per correct leg']],
 wolf:[
 [['Inspect the terrain',-15,'A gap opens between the pines.'],['Rush the blocked trail',30,'A wall of snow blocks your shortcut. Try again.'],['Observe from a distance',-10,'Tracks reveal a quieter path.']],
 [['Take the unobstructed path',-20,'You slip behind the ridge.'],['Approach the wolf',35,'The route is still blocked. Look beyond the wolf.'],['Backtrack to the fork',-15,'You spot a second trail.',5]],
 [['Continue to the trail marker',-20,'The trail opens.'],['Return to the wolf’s location',30,'The marker is behind you. Try again.']]],
 points:[['White Fang Trail',4,4,'The arch sits above the river, left of the fork.'],['Stone Arch',2,2,'Follow the ridge at the same elevation on the map.'],['Old Watchtower',5,2,'A lantern shines directly above the tower on the map.'],['Outpost 25',5,0]],
 dirs:['N','NE','E','SE','S','SW','W','NW'],
 storm:[0,-20,-10,-8],move:[0,-4,-5,-3],miss:[-8,-10,-12,-5],staff:2,assistFactor:.5,
 ranks:['Master Survivor','Wilderness Expert','Expedition Specialist','Born Survivor']
};
