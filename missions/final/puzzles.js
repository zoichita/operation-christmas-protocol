LastFile.games=(()=>{
 // Stable shuffled IDs keep partially assembled sequences valid across reloads.
 const records=[
   ['Annie is revealed as the Female ','T','itan in Stohess.'],
   ['The Colossal Titan breaches the outer g','a','te of Shiganshina.'],
   ['Eren and the Scouts reach the o','c','ean.'],
   ['Eren transforms into a ','T','itan during the Battle of Trost.'],
   ["The Scouts discover the truth about the outs",'i',"de world in Grisha's basement."]
 ];
 const chronology=[1,3,0,4,2];
 const letter=id=>records[id][1].toUpperCase();
 const names=['Kael','Drakon','Zenith'],skills=['Speed','Strength','Control'],pieces=['WARD','RO','BE'];
 const symbols=['Circle','Triangle','Square','Diamond','Star'],glyphs=['●','▲','■','◆','★'],colors=['#86caff','#ffd88a','#ff9297','#6cede0','#d3acff'];
 const signals=[[0,1,2,0],[3,0,4,1,2]];
 const grid=['QRSAD','·KITF','GMPCL','ONEHV','UXYZW'],directions=['North','East','South','West'],route=[1,1,1,2,2,3,3];
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ',message='GJIWTTR';
 const decode=n=>[...message].map(c=>alphabet[(alphabet.indexOf(c)-n+26)%26]).join('');
 const init=()=>({edition:11,answer:"",pair:-1,tiles:[],match:[-1,-1,-1],selected:-1,matched:false,round:0,path:[5],rotation:0,hints:0,static:false});
 function valid(p,i){
   const int=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;
   return p&&(p.edition!==11||i!==4||typeof p.answer==="string"&&/^[a-zA-Z]{0,7}$/.test(p.answer)&&(p.pair===-1||int(p.pair,7)))&&int(p.round,2)&&int(p.rotation,26)&&int(p.hints,10000)&&Array.isArray(p.match)&&p.match.length===3&&
    p.match.every(x=>x===-1||int(x,3))&&(!p.matched||p.match.every((x,j)=>x===j))&&
    Array.isArray(p.path)&&p.path.length>0&&p.path.length<=8&&p.path.every((v,j)=>v===[5,6,7,8,13,18,17,16][j])&&
    Array.isArray(p.tiles)&&p.tiles.every(x=>int(x,i===1?3:5))&&p.tiles.length<=[5,3,signals[p.round].length,0,0][i]&&
    (i===2||new Set(p.tiles).size===p.tiles.length);
 }
 const symbol=n=>`<span style="color:${colors[n]}" aria-hidden="true">${glyphs[n]}</span> ${symbols[n]}`;
 const face=n=>`<i style="background-position:${(n+1)%2*100}% ${Math.floor((n+1)/2)*100}%"></i>${names[n]}`;
 function wheel(n,pair){
   const selected=pair;
   const angle=i=>i*360/26;
   function ring(r,offset){
     return [...alphabet].map((c,i)=>{
       const pos=(i+offset)%26,a=angle(pos);
       const active=pos===selected;
       return (active?`<circle transform="rotate(${a})" cy="-${r}" r="16" fill="#9d3037" stroke="#ffe6aa"/>`:'')+
         `<text transform="rotate(${a}) translate(0 -${r}) rotate(${-a})" text-anchor="middle" dominant-baseline="central" ${active?'fill="white"':''}>${c}</text>`;
     }).join('');
   }
   const spokes=Array.from({length:26},(_,j)=>`<path transform="rotate(${angle(j+.5)})" d="M0 -191V-105"/>`).join('');
   const snow=Array.from({length:6},(_,j)=>`<path transform="rotate(${j*60})" d="M0 0V-57M-15 -44L0 -31 15 -44M-9 -54L0 -46 9 -54"/>`).join('');
   return `<defs><linearGradient id="brass6" x2="95%" y2="65%"><stop stop-color="#946029"/><stop offset=".32" stop-color="#ffe6ab"/><stop offset=".7" stop-color="#c89147"/><stop offset="1" stop-color="#ffe4a8"/></linearGradient></defs>
    <circle r="197" fill="#091a2b" stroke="url(#brass6)" stroke-width="4"/>
    <circle r="169" fill="none" stroke="url(#brass6)" stroke-width="42"/>
    <circle r="125" fill="none" stroke="#17334b" stroke-width="40"/>
    <g stroke="#765533" opacity=".55">${spokes}</g>
    <circle r="101" fill="none" stroke="#d3ae71" stroke-width="2"/>
    <circle r="86" fill="none" stroke="#68859b" stroke-dasharray="2 6"/>
    <g stroke="#a9d8ee" stroke-width="3" fill="none">${snow}</g>
    <circle r="9" fill="url(#brass6)"/>
    <g fill="#321e0c">${ring(169,0)}</g><g class="rotor6" fill="#fff3cd">${ring(125,n)}</g>
    <path transform="rotate(${angle(n)})" d="M-10 -88L0 -108 10 -88Z" fill="#df4951" stroke="#ffdaa0" stroke-width="2"/>`;
 }
 function cipher(p,b,main){
   const n=p.rotation;
   return `<div class="dispatch6">Five missions conquered.<br>Five artefacts recovered.<br>The number of your victories is the key.<br>Turn the wheel and uncover what remains hidden.</div>
    <p>Use your completed missions as the shift. Turn the inner ring or slide the key. Tap an outer letter to trace its match.</p>
    <div class="dial6"><div>
    <div class="legend6">Outer · Encrypted <span>Inner · Decoded</span></div>
    <svg class="decoder" viewBox="-200 -200 400 400" aria-label="Drag inner ring or tap outer alphabet">${wheel(n,p.outer)}</svg>
    <div class="line">${b('left','↶ Left')}<strong id="shift6"></strong>${b('right','Right ↷')}</div>
    <input id="key6" type="range" min="0" max="25" step="1" value="${n}" aria-label="Cipher shift">
    </div><div class="messages6">
    <small>Encrypted message</small>
    <div class="code6">${[...message].map((c,j)=>b('pair:'+j,c)).join('')}</div>
    <div class="pair6"></div><small>Decoded message</small>
    <div class="result6" aria-live="polite"></div><div class="status6" role="status"></div>
    ${main('check','CONFIRM LOCATION',n!==5)}</div></div>`;
 }
 function bindWheel(root,p,store,cue){
   const svg=root.querySelector('.decoder'),slider=root.querySelector('#key6');
   const keys=[...root.querySelectorAll('.code6 button')];
   let drag;
   function update(n,outer,initial=false){
     const old=p.rotation;
     p.rotation=(n+26)%26;p.outer=outer;
     const decoded=decode(p.rotation),ok=p.rotation===5&&decoded===LastFile.places[4];
     svg.innerHTML=wheel(p.rotation,outer);
     const delta=(old-p.rotation+39)%26-13;
     if(Math.abs(delta)===1&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
       svg.querySelector('.rotor6').animate([{transform:'rotate('+delta*360/26+'deg)'},{transform:'rotate(0deg)'}],80);
     }
     slider.value=p.rotation;
     root.querySelector('#shift6').innerHTML='Shift '+p.rotation+'<br>A ↔ '+alphabet[p.rotation];
     root.querySelector('.pair6').textContent=outer>=0?alphabet[outer]+' → '+alphabet[(outer-p.rotation+26)%26]:'Tap a letter to trace a pair';
     keys.forEach((k,j)=>k.classList.toggle('chosen',alphabet.indexOf(message[j])===outer));
     root.querySelector('.result6').innerHTML=[...decoded].map((c,j)=>'<b class="'+(alphabet.indexOf(message[j])===outer?'lit':'')+'">'+c+'</b>').join('');
     root.querySelector('.status6').textContent=ok?'TRANSMISSION DECRYPTED':'';
     root.querySelector('[data-f=check]').disabled=!ok;
     if(!initial){store();if(old!==p.rotation)cue()}
   }
   update(p.rotation,Number.isInteger(p.outer)&&p.outer>=0&&p.outer<26?p.outer:-1,true);
   slider.oninput=()=>update(+slider.value,p.outer);
   root.querySelector('[data-f=left]').onclick=()=>update(p.rotation-1,p.outer);
   root.querySelector('[data-f=right]').onclick=()=>update(p.rotation+1,p.outer);
   keys.forEach((k,j)=>k.onclick=()=>update(p.rotation,alphabet.indexOf(message[j])));
   const angle=(e,d)=>Math.atan2(e.clientX-d.x,d.y-e.clientY);
   svg.onpointerdown=e=>{
     if(!e.isPrimary||e.button!==0)return;
     const b=svg.getBoundingClientRect();
     const d={id:e.pointerId,x:b.left+b.width/2,y:b.top+b.height/2,start:p.rotation};
     const r=Math.hypot(e.clientX-d.x,e.clientY-d.y)/b.width;
     if(r>.5)return;
     d.a=angle(e,d);
     if(r>=.365){update(p.rotation,(Math.round(d.a*13/Math.PI)+26)%26);return}
     if(r<.06)return;
     svg.setPointerCapture(e.pointerId);drag=d;
   };
   svg.onpointermove=e=>{
     if(!drag||drag.id!==e.pointerId)return;
     const n=(drag.start+Math.round((angle(e,drag)-drag.a)*13/Math.PI)+26)%26;
     if(n!==p.rotation)update(n,p.outer);
   };
   svg.onpointercancel=svg.onlostpointercapture=svg.onpointerup=e=>{if(drag?.id===e.pointerId)drag=null};
 }


 function render(i,p,b,main){
   const t=p.tiles,seq=signals[p.round];
   const row=html=>'<div class="line">'+html+'</div>';
   const tiles=(length,show)=>row(Array.from({length},(_,j)=>b('remove:'+j,j<t.length?show(t[j]):'—','tile',j>=t.length)).join(''));
   const confirm=(off=false)=>row(b('clear','Clear')+main('check','Confirm',off));
   switch(i){
    case 0:return '<p>Five events changed humanity&#39;s fate. Restore their chronological order, from earliest to latest, and recover the hidden coordinates.</p>'+
      '<div class="manifest archive6"><div class="rampart6" aria-hidden="true">◆</div>'+
      records.map(([a,c,d],j)=>b('pick:'+j,a+'<mark>'+c+'</mark>'+d,'',t.includes(j))).join('')+'</div>'+
      '<p class="tip6">Tap a card to add it. Tap a letter to remove it.</p>'+tiles(5,letter)+confirm(t.length!==5);
    case 1:return !p.matched?'<p>Choose a warrior, then assign a trait. Match all three.</p>'+row([2,0,1].map(n=>b('select:'+n,face(n)+'<em>'+(skills[p.match[n]]||'—')+'</em>',p.selected===n?'chosen':'')).join(''))+
      row([1,2,0].map(n=>b('skill:'+n,skills[n])).join(''))+main('check','Verify matches'):
      '<p>Tap the warriors in the order you defeated them.</p>'+row([1,2,0].map(n=>b('pick:'+n,face(n)+'<em>'+pieces[n]+'</em>','',t.includes(n))).join(''))+
      tiles(3,n=>names[n])+confirm(t.length!==3);
    case 2:return '<p>Round '+(p.round+1)+' / 2 '+(p.round?' · LIVING':'')+' · Replay the signal, then repeat it.</p>'+
      '<div class="beam" role="status">'+(p.static?seq.map(n=>symbol(n)).join('　'):'Signal ready')+'</div>'+
      row(b('play','Play signal')+b('slow','Slow')+b('static','Static'))+
      tiles(seq.length,n=>glyphs[n])+'<div class="keys">'+symbols.map((s,n)=>b('pick:'+n,symbol(n))).join('')+'</div>'+confirm(t.length!==seq.length);
    case 3:return '<p>↑ North · From the origin, travel three sectors east, two south, then two west.</p><div class="chart">'+[...grid.join('')].map((c,j)=>`<span class="${p.path.at(-1)===j?'here':p.path.includes(j)?'visited':''}">${j===5?'Start':p.path.includes(j)?c:'·'}</span>`).join('')+'</div><p>Recovered · '+p.path.slice(1).map(j=>grid.join('')[j]).join(' ')+'</p>'+
      row(directions.map((d,j)=>b('move:'+j,d)).join(''))+b('clear','Reset route')+main('check','Verify route',p.path.length!==8);
    case 4:return cipher(p,b,main);
   }
 }
 function act(i,p,key,n){
   const t=p.tiles,seq=signals[p.round];
   switch(key){
    case 'pick':
      if(i===2&&t.length<seq.length)t.push(n);
      else if(i<2&&!t.includes(n))t.push(n);
      break;
    case 'remove':t.splice(n,1);break;
    case 'clear':p.tiles=[];p.path=[5];break;
    case 'select':p.selected=n;break;
    case 'skill':
      if(p.selected<0)return 'Choose a warrior first.';
      p.match=p.match.map(v=>v===n?-1:v);p.match[p.selected]=n;p.selected=-1;break;
    case 'static':p.static=true;break;
    case 'move':{
      const j=p.path.at(-1),next=j+[-5,1,5,-1][n];
      if(next<0||next>=25||Math.abs(j%5-next%5)>1)return 'Grid boundary. Choose another direction.';
      if(n!==route[p.path.length-1])return 'Off route. Check the log and retry here.';
      p.path.push(next);break;
    }
    case 'pair':p.pair=n;break;
    case 'left':case 'right':p.rotation=(p.rotation+(key==='right'?1:25))%26;break;
    case 'check':
      if(i===0&&t.length===5&&chronology.every((id,k)=>t[k]===id))return true;
      if(i===1){
        if(!p.matched){
          if(!p.match.every((v,j)=>v===j))return 'Check the warrior traits.';
          p.matched=true;return 'Matched. Restore the tournament order.';
        }
        if(t.map(j=>pieces[j]).join('')===LastFile.places[i])return true;
      }
      if(i===2){
        if(t.join()!==seq.join()){p.tiles=[];return 'Signal mismatch. Retry this round.'}
        if(p.round)return true;
        p.tiles=[];
        p.round=1;return 'LIVING recovered. Play the second signal.';
      }
      if(i===3&&p.path.slice(1).map(j=>grid.join('')[j]).join('')===LastFile.places[i])return true;
      if(i===4){
        if(p.rotation===5&&decode(p.rotation)===LastFile.places[4])return true;
      }
      return 'Not quite. Adjust your answer and try again.';
   }
   return '';
 }
 return {bindWheel,wheel,init,valid,signals,symbol,render,act,decode,route,directions};
})();
