LastFile.ending=(stage,helpers)=>{
 const {b,main,head,p,img,cert,totals,frame,still}=helpers,D=LastFile;
 const mono=pair=>`<svg class="monogram" viewBox="0 0 160 160" aria-label="${pair?'Z and D':'Z'}"><g fill="none" stroke="#f7d798"><circle cx="80" cy="80" r="73"/><path d="M80 1L159 80 80 159 1 80Z"/><path d="M39 54Q46 40 95 43L46 108Q65 97 108 108M45 51L100 39" stroke-width="4"/>${pair?'<path d="M77 62V124M63 63C150 38 143 140 65 122" stroke-width="4"/>':''}</g></svg>`;
 const back=b('done','Return to completion');
 const save='<a class="gold6" href="'+cert+'" download="Christmas-Protocol.png">Save certificate</a>';
 switch(stage){
  case 'ready':return head('5 / 5 · All authentication codes verified','All five treasures recovered')+p('Place all five recovered packages in front of you.\n\nKeep them sealed.\n\nOne final classified file remains.')+
    '<div class="seal6">006</div>'+main('film','Access final classified file');
  case 'film':{
    const shots=['All five treasures recovered.','All six missions completed.','Operation status: SUCCESSFUL.','But there is one final classified file.','CLASSIFIED FILE 006'];
    const copy='Every challenge was designed for you.\n\nEvery detail had a purpose.\n\nAnd behind every mission...\n\nThere was someone who knows you better than anyone.';
    return still?head('Classified file 006','The Architect')+'<div class="strip6">'+D.scenes.slice(0,5).map((src,i)=>img(src,D.memories[i])).join('')+'</div>'+p(shots.join('\n'))+p(copy)+main('identity','Declassify identity'):
      '<div class="film6">'+(frame<5?img(D.scenes[frame],D.memories[frame])+head('Archive / 0'+(frame+1),shots[frame]):frame===5?p(copy):head('Identity disclosure authorised','The Architect'))+'</div>'+b('identity','Skip cinematic');
  }
  case 'identity':return mono(false)+head('Identity declassified · The Architect','ZOI')+p('The person behind every challenge.\nThe person beside you in every adventure.')+main('dark','Continue');
  case 'dark':return '<div role="status" aria-label="Opening the next chapter"></div>';
  case 'photo':return '<figure>'+img('final/memory.webp','Zoi and Dimitris together in the snow in Sweden')+'<figcaption>Sweden — Where our next chapter began</figcaption></figure>'+p('Some adventures change your life forever.\nThis was one of ours.')+main('letter','Continue');
  case 'letter':return head('A personal letter','For Dimitris')+p('My dearest Dimitris,')+main('full','Read full letter');
  case 'full':return '<div class="note6">'+D.letter.split('\n\n').map(s=>'<p>'+escapeText(s)+'</p>').join('')+'</div>'+main('wedding','Continue');
  case 'wedding':{
    const days=D.days();
    return mono(true)+head('The game ends. Our story continues.','Zoi & Dimitris')+head('Next adventure','A lifetime together')+
      '<div class="date6">04.09.2027</div>'+p('SEPTEMBER 4, 2027')+
      '<div class="days6">'+(days>0?days+(days===1?' DAY':' DAYS'):days===0?'TODAY':'OUR FOREVER ADVENTURE CONTINUES')+'<br>2 SOULS · ∞ ADVENTURES</div>'+p('My favourite adventure will always be you.')+main('permission','Continue');
  }
  case 'permission':return head('Final authorisation granted','You may now open your presents')+p('No more puzzles.\n\nNo more secret codes.\n\nNo more missions.\n\nJust you, your presents, and the person who loves you.')+p('MERRY CHRISTMAS, MY LOVE.')+main('certificate','Continue to certificate');
  case 'certificate':return '<img class="cert6" alt="Dimitris — Certificate of Completion" src="'+cert+'">'+save+b('large','Full-resolution preview')+main('done','Operation complete');
  case 'large':return p('Press and hold the image or use Save image in your browser.')+b('certificate','Back to certificate')+'<img class="original6" alt="Full-size certificate" src="'+cert+'">';
  case 'memories':return head('Campaign archive','Memories')+back+D.memories.map((name,i)=>img(D.scenes[i],name)+p('0'+(i+1)+' · '+name+' · '+statusOf(i)+'\n'+escapeText(player.achievements[i]||''))).join('')+b('full','Read final letter')+b('certificate','Certificate')+back;
  case 'replays':return head('Practice · No packages needed','Replay puzzles')+D.titles.map((name,i)=>b('practice:'+i,name)).join('')+back;
  case 'done':return head('Operation complete · Legendary Christmas Agent','Dimitris')+p(totals)+p('MERRY CHRISTMAS\n25 DECEMBER 2026')+save+b('certificate','View certificate')+b('photo','Our real adventure')+b('full','Read final letter')+b('film','Replay final cinematic')+b('memories','View campaign memories')+b('replays','Replay puzzles')+main('exit','Return to mission control');
 }
};
