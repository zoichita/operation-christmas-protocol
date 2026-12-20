Frost.View=class{
 constructor(canvas,images,game){
   this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});
   this.images=images;this.g=game;this.sparks=[];
   this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   this.resize();
 }
 resize(){
   const w=Math.max(this.canvas.clientWidth,1),h=Math.max(this.canvas.clientHeight,1);
   const ratio=Math.min(devicePixelRatio,2,1280/w,1280/h);
   this.canvas.width=Math.round(w*ratio);this.canvas.height=Math.round(h*ratio);
   this.height=800*h/w;
   this.ctx.setTransform(this.canvas.width/800,0,0,this.canvas.width/800,0,0);
 }
 burst(x){
   if(this.reduced)return;
   for(let i=0;i<14&&this.sparks.length<32;i++){
     const a=i*2.4;this.sparks.push({x,y:this.g.time,dx:Math.cos(a),dy:Math.sin(a)});
   }
 }
 glow(x,y,r,color,level=.6){
   const c=this.ctx,grad=c.createRadialGradient(x,y,0,x,y,r);
   grad.addColorStop(0,color);grad.addColorStop(1,color+'00');
   c.globalAlpha=level;c.fillStyle=grad;c.fillRect(x-r,y-r,r*2,r*2);c.globalAlpha=1;
 }
 line(x,y,u,v,col,size){
   const c=this.ctx;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=size;c.stroke();
 }
 pose(f){
   const g=this.g,p=f===g.hero;
   if(['clash','impact'].includes(g.mode))return 11;
   if(g.mode==='ascend'&&p)return g.clock<1?15:g.clock<4?10:0;
   if(g.mode==='intro'&&!p)return 10;
   if(g.mode==='showdown')return 15;
   if(g.mode==='lost'||g.mode==='won')return f.hp?13:12;
   if(f.flash||f.state==='hurt')return 9;
   switch(f.state){
   case 'dodge':return 8;
   case 'charge':return Math.floor(f.age*3)%2?10:15;
   case 'guard':return 7;
   case 'attack':return f.age<f.action.start?(f.move>2?15:14):f.age<f.action.start+f.action.active+(f.move===1?.17:.09)?f.action.pose:1;
   case 'wind':return f.kind==='special'?15:14;
   case 'strike':return f.kind==='special'&&g.round!==0?11:f.kind==='heavy'?6:4+f.hits%2;
   }
   return f.walk<0?3:f.walk?[1,2,1,0][Math.floor(g.time*9)%4]:0;
 }
 actor(f){
   const g=this.g,c=this.ctx,p=f===g.hero;
   const cell=this.pose(f),asc=p&&g.mode==='ascend',awake=p&&(g.awake||asc);
   const tint=p?(awake?'#70f5df':'#59c9ff'):g.spec.tint;
   const boosting=asc||f.state==='charge'||f.state==='wind'||cell===11||(!p&&g.phase)||awake;
   const pulse=this.reduced?0:Math.sin(g.time*6);
   const edge=Math.min(f.x,800-f.x);
   const size=Math.min(this.size*(p?1:g.round===1?1.12:1),edge*2);
   const x=f.x,y=this.floor;
   c.save();c.translate(x,y);c.scale(f.dir*size/260,size/260);
   c.fillStyle='#061220b0';c.beginPath();c.ellipse(0,0,87,14,0,0,Math.PI*2);c.fill();
   this.glow(0,-105,boosting?190+8*pulse:125,tint,boosting?.82:.27);
   if(f.state==='charge'){
     c.save();
     c.strokeStyle='#98eeff';c.lineWidth=4;
     for(let i=0;i<2;i++){
       const t=(i*.5+(this.reduced?.15:g.time*1.35))%1;
       c.globalAlpha=.85*(1-t);c.beginPath();
       c.ellipse(0,-110,74+t*36,116+t*27,0,0,Math.PI*2);c.stroke();
     }
     c.restore();
   }
   if(boosting){
     for(let i=0;i<18;i++){
       const t=(i*.373+(this.reduced?0:g.time*.94))%1;
       const u=(i%2?1:-1)*(65+Math.sin(i*12+t*4)*38);
       this.line(u,-260*t,u-8,-260*t-8-i%4*4,awake&&i%2?'#f2d37a':tint,2+i%3);
     }
   }
   if(cell===8||cell===2){
     c.globalAlpha=.19;this.sprite(p,cell,-32,0);c.globalAlpha=1;
   }
   const shift=cell===4?19:cell===6?30:cell===5?16:0;
   this.sprite(p,cell,shift,cell===0?pulse*1.6:0);
   if(p&&cell===5&&!this.reduced){
     // Trace the sweep of the raised boot during the roundhouse.
     c.save();c.globalAlpha=Math.max(0,1-(f.age-f.action.start)*3);
     c.strokeStyle='#ffe2a1';c.lineWidth=6;c.beginPath();
     c.arc(-30,-159,167,-.26,.72);c.stroke();c.restore();
   }
   if(awake&&cell===0)this.glow(37,-198,7,'#aaffef',.9);
   if(asc||cell===10||f.state==='charge'){
     for(let i=0;i<8;i++){
       const a=(i*.417+(this.reduced?0:g.time*.6))%1;
       c.fillStyle=i%2?'#766f67':'#e5e3d8';
       c.fillRect((i%2?1:-1)*(65+Math.cos(i)*39),-a*126,6,5);
     }
   }
   if(cell===7)this.glow(60,-137,62,'#d7faff',.54);
   if(cell===15||cell===11)this.glow(cell===11?94:25,-146,50+pulse*6,tint);
   if(f.state==='wind'){
     c.fillStyle='#080f1bee';c.fillRect(-21,-277,42,38);c.fillStyle='#ffe18b';c.font='bold 34px Arial';c.fillText('!',-6,-247);
   }
   c.restore();
 }
 sprite(own,i,dx,dy){
   this.ctx.drawImage(this.images[own?'agent':this.g.spec.id],i%4*352,Math.floor(i/4)*352,352,352,-130+dx,-251+dy,260,260);
 }
 beam(x,u,color,ultimate=false,y=this.floor-this.size*.51){
   const c=this.ctx;
   c.lineCap='round';
   this.line(x,y,u,y,color+'55',ultimate?86:56);
   this.line(x,y,u,y,color,ultimate?50:30);
   this.line(x,y,u,y,'#ffffff',ultimate?26:14);
   if(ultimate){
     for(const sign of [-1,1]){
       c.beginPath();c.moveTo(x,y);
       c.quadraticCurveTo((x+u)/2,y+sign*86,u,y);
       c.strokeStyle='#ffdf86';c.lineWidth=5;c.stroke();
     }
   }
   this.glow(u,y,76,color,.95);
   this.glow(u,y,43,'#ffffff',1);
 }
 paint(){
   const c=this.ctx,g=this.g,h=this.height,t=this.reduced?0:g.time;
   const camera=Math.min(1,(g.distance-120)/380);
   const hit=g.freeze>0&&!this.reduced,transform=g.mode==='ascend';
   this.size=Math.min(277-camera*22,h*.57);
   this.floor=h*.77;
   const w=Math.max(828,h*1.25);
   const left=(800-w)/2+(400-(g.hero.x+g.enemy.x)/2)*.055;
   const top=this.floor-w*.627;
   c.fillStyle='#091931';c.fillRect(0,0,800,h);
   c.drawImage(this.images.arena,left,top,w,w);
   if(g.phase||g.shots.length||g.mode==='clash'){
     c.fillStyle=g.phase?'#220e495c':'#04102744';c.fillRect(0,0,800,h);
   }
   if(g.phase)this.glow(640,h*.31,290,'#853cf6',.4);
   if(g.awake||transform){
     for(let i=0;i<5;i++)this.glow(i*200,Math.sin(t+i)*50,240,'#42ffd2',.34);
   }
   c.save();
   if(hit)c.translate(4,-2);
   this.actor(g.enemy);
   const casting=g.hero.state==='attack'&&g.hero.move>2&&g.hero.age<g.hero.action.start;
   if((transform||casting)&&!this.reduced){
     const zoom=Math.min(h*.74/this.size,g.hero.x*2/this.size,1+(transform?Math.sin(Math.PI*g.clock/4.5)*.49:Math.sin(Math.PI*g.hero.age/g.hero.action.start)*.09));
     c.translate(g.hero.x,this.floor);c.scale(zoom,zoom);c.translate(-g.hero.x,-this.floor);
   }
   for(let i=0;i<46;i++){
     const x=(i*447+13*t)%810,y=(i*157+t*(18+i%4*11))%h;
     c.fillStyle='#ffffffad';c.fillRect(x,y,2+i%3,2+i%3);
   }
   this.actor(g.hero);
   for(const s of g.shots){
     const y=s.kind==='quake'?this.floor-24:this.floor-this.size*.53;
     const color=s.own?s.kind==='aurora'?'#70f5df':'#59c9ff':g.spec.tint;
     this.beam(s.x-s.dir*Math.min(142,s.age*355),s.x,color,s.kind==='aurora',y);
     if(s.kind==='quake')this.line(s.x,y,s.x+28,y-94,color,22);
   }
   if(g.mode==='clash'||g.mode==='impact'){
     const mid=(g.hero.x+g.enemy.x)/2;
     const point=g.mode==='impact'?g.success?g.enemy.x:g.hero.x:mid+(g.power-.5)*g.distance*.69;
     this.beam(g.hero.x+38,point,g.awake?'#70f5df':'#59c9ff',!!g.awake);
     this.beam(g.enemy.x-38,point,g.spec.tint);
     this.glow(point,this.floor-this.size*.51,100+Math.sin(t*12)*10,'#fff7b5',.9);
   }
   this.sparks=this.sparks.filter(a=>g.time-a.y<.31);
   for(const a of this.sparks){
     const q=(g.time-a.y)*430,x=a.x+a.dx*q,y=this.floor-this.size*.5+a.dy*q;
     this.line(x,y,x+16*a.dx,y+16*a.dy,'#ffdf84',4);
   }
   c.restore();
   if(transform){
     if(g.clock<2.6){
       const width=Math.min(800,h*.97),cx=400-width/2,cy=h*.04;
       c.drawImage(this.images.faces,1,105,624,255,cx,cy,width,width*.41);
       if(g.clock>1.3)for(const d of [.458,.584])this.glow(cx+width*d,cy+width*.099,width*.029,'#66ffeb',.95);
     }else this.glow(g.hero.x,this.floor-this.size*.45,470,'#f2d37a',Math.max(0,1-(g.clock-2.6)*.8));
   }
 }
};
