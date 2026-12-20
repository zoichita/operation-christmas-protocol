LastFile.games=(()=>{
 const records=[[3,'Winter ','T','ransport'],[1,'','A','lpine Supplies'],[5,'Classified ','C','argo'],[2,'','T','actical Equipment'],[4,'Emergency ','I','nventory']];
 const names=['Kael','Drakon','Zenith'],skills=['Speed','Strength','Control'],pieces=['WARD','RO','BE'];
 const symbols=['Circle','Triangle','Square','Diamond','Star'],glyphs=['●','▲','■','◆','★'],colors=['#86caff','#ffd88a','#ff9297','#6cede0','#d3acff'];
 const signals=[[0,1,2,0],[3,0,4,1,2]];
 const grid=['QRSAD','·KITF','GMPCL','ONEHV','UXYZW'],directions=['North','East','South','West'],route=[1,1,1,2,2,3,3];
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ',message='GJIWTTR';
 const decode=n=>[...message].map(c=>alphabet[(alphabet.indexOf(c)-n+26)%26]).join('');
 const init=()=>({tiles:[],match:[-1,-1,-1],selected:-1,matched:false,round:0,path:[5],rotation:0,hints:0,static:false});
 function valid(p,i){
   const int=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;
   return p&&int(p.round,2)&&int(p.rotation,26)&&int(p.hints,10000)&&Array.isArray(p.match)&&p.match.length===3&&
    p.match.every(x=>x===-1||int(x,3))&&(!p.matched||p.match.every((x,j)=>x===j))&&
    Array.isArray(p.path)&&p.path.length>0&&p.path.length<=8&&p.path.every((v,j)=>v===[5,6,7,8,13,18,17,16][j])&&
    Array.isArray(p.tiles)&&p.tiles.every(x=>int(x,i===1?3:5))&&p.tiles.length<=[5,3,signals[p.round].length,0,0][i]&&
    (i===2||new Set(p.tiles).size===p.tiles.length);
 }
 const symbol=n=>`<span style="color:${colors[n]}" aria-hidden="true">${glyphs[n]}</span> ${symbols[n]}`;
 const face=n=>`<i style="background-position:${(n+1)%2*100}% ${Math.floor((n+1)/2)*100}%"></i>${names[n]}`;
 function wheel(n){
   function ring(r,offset){
     return [...alphabet].map((c,i)=>`<text transform="rotate(${(i+offset)*360/26})" y="-${r}" text-anchor="middle" dominant-baseline="central">${c}</text>`).join('');
   }
   return `<svg class="decoder" viewBox="-200 -200 400 400" aria-label="Fixed outer alphabet, inner alphabet rotated ${n} steps">
    <defs><linearGradient id="brass6" x2="95%" y2="65%"><stop stop-color="#805022"/><stop offset=".3" stop-color="#ffe2a0"/><stop offset=".65" stop-color="#be8840"/><stop offset="1" stop-color="#f8d689"/></linearGradient></defs>
    <image href="assets/wilderness/wheel.svg" x="-200" y="-200" width="400" height="400"/>
    <circle r="157" fill="none" stroke="url(#brass6)" stroke-width="37"/>
    <circle r="112" fill="none" stroke="#101c2c" stroke-width="32"/>
    <g fill="#301c0e">${ring(156,0)}</g><g fill="#ffdf98">${ring(112,n)}</g>
    <path d="M-9-180L0-171 9-180Z" fill="#aa2232"/></svg>`;
 }
 function render(i,p,b,main){
   const t=p.tiles,seq=signals[p.round];
   const row=html=>'<div class="line">'+html+'</div>';
   const tiles=(length,show)=>row(Array.from({length},(_,j)=>b('remove:'+j,j<t.length?show(t[j]):'—','tile',j>=t.length)).join(''));
   const confirm=(off=false)=>row(b('clear','Clear')+main('check','Confirm',off));
   switch(i){
    case 0:return '<p>Recover the marked letters in shipment priority order. Tap a tile to remove it.</p><div class="manifest">'+records.map(([num,a,c,d],j)=>b('pick:'+j,'0'+num+'　'+a+'<mark>'+c+'</mark>'+d,'',t.includes(j))).join('')+'</div>'+tiles(5,n=>records[n][2])+confirm(t.length!==5);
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
    case 4:return '<p>Five victories. Five artefacts. One final rotation.</p>'+wheel(p.rotation)+'<div class="readout">'+message+' → '+decode(p.rotation)+'</div>'+row(b('left','↶ Left')+'<strong>Shift '+p.rotation+'</strong>'+b('right','Right ↷'))+main('check','Confirm decryption');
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
    case 'left':case 'right':p.rotation=(p.rotation+(key==='right'?1:25))%26;break;
    case 'check':
      if(i===0&&t.map(j=>records[j][2]).join('')===LastFile.places[i])return true;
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
      if(i===4&&decode(p.rotation)===LastFile.places[i])return true;
      return 'Not quite. Adjust your answer and try again.';
   }
   return '';
 }
 return {init,valid,signals,symbol,render,act,decode,route,directions};
})();
