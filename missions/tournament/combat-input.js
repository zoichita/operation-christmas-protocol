Frost.bind=(root,game,pause,active)=>{
 const keys={a:'left',d:'right',arrowleft:'left',arrowright:'right',j:'attack',k:'guard',l:'dodge',i:'charge',o:'special',u:'awaken',' ':'power'};
 const held=new Map(),events=new AbortController();
 const listen=(target,type,fn)=>target.addEventListener(type,fn,{signal:events.signal});
 function press(id,key){
   if(!active()||held.has(id))return;
   sound.activate();
   held.set(id,key);
   root.querySelector('[data-key="'+key+'"]')?.classList.add('pressed');
   game.down(key);
 }
 function release(id){
   const key=held.get(id);held.delete(id);
   if(!key||[...held.values()].includes(key))return;
   root.querySelector('[data-key="'+key+'"]')?.classList.remove('pressed');
   game.up(key);
 }
 function clear(){for(const id of held.keys())release(id);game.release()}
 listen(root,'pointerdown',e=>{
   const b=e.target.closest('[data-key]');
   if(!b||e.button!==0)return;
   if(b.disabled||!active())return;
   e.preventDefault();
   // Window release listeners also cover browsers that refuse capture.
   if(b.hasPointerCapture?.(e.pointerId)===false){
     try{b.setPointerCapture(e.pointerId)}catch{}
   }
   press(e.pointerId,b.dataset.key);
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])listen(window,type,e=>release(e.pointerId));
 listen(root,'click',e=>{
   const b=e.target.closest('[data-key]');
   if(e.detail===0&&b){press('accessible',b.dataset.key);release('accessible')}
 });
 listen(window,'keydown',e=>{
   const k=e.key.toLowerCase();
   if(!active()||e.ctrlKey||e.altKey||e.metaKey||!keys[k])return;
   if(k===' '&&e.target.tagName==='BUTTON'&&game.mode!=='clash')return;
   e.preventDefault();if(!e.repeat)press(k,keys[k]);
 });
 listen(window,'keyup',e=>release(e.key.toLowerCase()));
 listen(window,'blur',pause);
 const orientation=matchMedia('(orientation: landscape)');
 listen(orientation,'change',clear);
 listen(window,'orientationchange',clear);
 listen(window,'pointerout',e=>{if(!e.relatedTarget&&e.pointerType==='mouse')release(e.pointerId)});
 listen(document,'visibilitychange',()=>{if(document.hidden)pause()});
 listen(window,'pagehide',pause);
 listen(root,'contextmenu',e=>{if(e.target.closest('[data-key]'))e.preventDefault()});
 return {clear,dispose(){clear();events.abort()}};
};
