const blackwood = (()=>{
 const evidence=[
 ['boot_prints','Wet Boot Prints',41,65,'Wet boot prints lead towards the area where the packages were stored. The right footprint has a distinctive triangular section missing from its tread.'],
 ['access_log','Security Access Log',11,15,'The electronic security log records access card V-03 entering and leaving the study during the disappearance window.','23:32 — Access card V-03 — ENTRY<br>23:36 — Access card V-03 — EXIT'],
 ['untouched_snow','Untouched Snow',59,25,'The snowfall ended at 23:15. The snow surrounding the outdoor equipment shed remains completely undisturbed. No footprints lead to or from the shed.', 'The visible path is the only way to reach the shed. No fresh snow fell between 23:15 and discovery.'],
 ['shipping_manifest','Shipping Manifest',80,44,'At 23:25, all five classified packages were confirmed inside a closed, opaque transport crate in the study.','The crate arrived sealed. Only the count was released. No descriptions or photographs were shared.'],
 ['broken_glass','Broken Glass',20,64,'A broken crystal glass has been concealed beneath a piece of furniture.'],
 ['hidden_letter','Hidden Letter',87,85,'A private handwritten letter has been concealed between the pages of a book.']
 ].map(([id,name,x,y,text,note=''],i)=>({id,name,x,y,text,note,i}));
 const people=[
 ['Arthur Blackwell','The Butler · 58','I have served this household for twenty-five years. I find this accusation rather insulting.'],
 ['Evelyn Frost','The Guest · 29','A detective on Christmas Eve? How wonderfully dramatic.'],
 ['Victor Hale','The Mountain Guide · 34',"Missing packages? Sounds serious. Unfortunately, you've got the wrong man."]
 ];
 const when='Where were you between 23:25 and 23:40?', enter='Did you enter the study?';
 const questions=[
 [when,'In the dining room, polishing the silverware. Miss Frost could see me through the open connecting doors.',0],
 [enter,'Not after 23:20. I have no reason to interfere with confidential shipments.',1],
 ['What do you know about the broken glass?','Oh... very well. I broke it earlier. An expensive crystal glass. I was hoping nobody would notice.',2,4],
 ['Did you see anything unusual?','Mr. Hale returned to the hallway shortly before 23:40. He seemed to be in quite a hurry.',3],
 [when,'In the lounge, reading by the fireplace. Arthur was polishing silverware in the adjoining dining room.',5],
 ["Can you confirm Arthur's story?",'Yes. The connecting doors were open. I could see him the entire time.',4],
 ['What were you really reading?', "Fine. A private letter. Curiosity is a terrible habit, apparently. But I didn't take any packages.",7,5],
 ['Did you see Victor?','At around 23:37, he came from the interior hallway. I never saw him use the exterior door.',6],
 [when,'Outside, at the equipment shed. I was there the entire time, checking my gear.',8],
 [enter,"No. I haven't entered that room at all tonight.",10],
 ['Who owns access card V-03?', "That's my personal card. Nobody else has used it. It's been with me all evening.",9],
 ['May I inspect your boots?','Of course. The right sole has a triangular piece missing. Damaged it during an expedition last winter.',8]
 ].map(([ask,reply,face,requires],i)=>({ask,reply,face,requires,i,who:Math.floor(i/4)}));
 const rules=[
 [[9,11],"The distinctive tread pattern matches Victor's boot, contradicting his claim that he never entered the study."],
 [[10,9],"Victor's own access card entered and exited the study during the disappearance window."],
 [[8],"The shed's only access path remained untouched after snowfall ended, contradicting Victor's outdoor alibi."]
 ];
 const timeline=[
 ['23:15','Snowfall ends.',2],['23:25','All five packages verified inside the study.',3],
 ['23:32','Access card V-03 enters the study.',1],['23:36','Access card V-03 exits the study.',1],
 ['23:37','Evelyn sees Victor in the interior hallway.',null,7],['23:40','Packages reported missing.']
 ];
 const tactics=[
 ['I know you took the packages. Confess.',"An accusation isn't evidence. Surely you know that."],
 ['Your access card was used. You have no way out.',"Fine. Perhaps I entered the study. That doesn't mean I moved anything."],
 ['Whoever took the packages must have noticed the bright red ribbons.',"Red ribbons? They were gold. And the smallest package didn't have a ribbon at all—"]
 ];
 const hints={
 study:['Start at the door, then work your way down.','Look for something that could identify who entered the room.','Check the reader, window, clipboard and wet trail.'],
 lounge:['Check the interview counts. Optional questions can wait.','Ask Victor about his access card and his equipment.'],
 board:['Choose an object, then a statement it tests.',"Compare Victor's claimed location with the condition of the snow.",'Test the study denial against both the reader and the tread.'],
 trap:['What could only someone who opened the crate know?','A liar may defend himself against an accusation. Try making him correct a false detail instead.'],
 report:['Distinguish opportunity from knowledge.','Compare the shipping record with the correction.']
 };
 return {evidence,people,questions,rules,timeline,tactics,hints};
})();
