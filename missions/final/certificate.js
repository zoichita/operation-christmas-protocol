LastFile.certificate=function(profile){
 const canvas=document.createElement('canvas');canvas.width=1800;canvas.height=2400;
 const c=canvas.getContext('2d'),cream='#fff0ce';
 const navy=c.createRadialGradient(900,600,0,900,1100,1500);
 navy.addColorStop(0,'#1c364f');navy.addColorStop(1,'#040b19');
 c.fillStyle=navy;c.fillRect(0,0,1800,2400);
 const brass=c.createLinearGradient(180,0,1630,2200);
 ['#b98842','#ffe5a7','#b48644','#ffedb9','#d0a45f'].forEach((v,i)=>brass.addColorStop(i/4,v));
 function line(x,y,a,b){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
 function label(s,y,size,style='',font='Georgia',color=brass){
   c.fillStyle=color;c.font=style+' '+size+'px '+font;c.textAlign='center';c.fillText(s,900,y,1480);
 }
 c.strokeStyle=brass;
 for(const n of [60,85,110]){c.lineWidth=n===85?9:2;c.strokeRect(n,n,1800-2*n,2400-2*n)}
 for(const x of [110,1690])for(const y of [110,2290]){
   c.save();c.translate(x,y);c.scale(x===110?1:-1,y===110?1:-1);c.lineWidth=4;
   for(const a of [64,108,148]){line(0,a,a,0);line(0,a,a,a);line(a,a,a,0)}
   c.restore();
 }
 label('OPERATION: CHRISTMAS PROTOCOL',252,48,'bold','Arial');
 c.save();c.translate(900,515);
 for(const r of [168,150,132,22]){c.lineWidth=r===150?9:3;c.beginPath();c.arc(0,0,r,0,7);c.stroke()}
 for(let j=0;j<12;j++){
   c.lineWidth=7;line(0,20,0,j%2?70:115);
   if(!(j%2))for(const y of [52,81])for(const d of [-1,1])line(0,y,d*26,y+25);
   c.rotate(Math.PI/6);
 }
 c.restore();
 label('CERTIFICATE OF COMPLETION',835,94);
 label('This certificate is proudly presented to',967,55,'italic','Georgia',cream);
 label('DIMITRIS',1175,177,'bold');
 line(300,1238,1500,1238);
 ['For successfully completing all classified missions','and demonstrating exceptional intelligence,','strength, discipline and determination.'].forEach((s,i)=>label(s,1350+72*i,55,'','Georgia',cream));
 label('LEGENDARY CHRISTMAS AGENT',1650,65,'bold');
 label(profile.completed.length+'/6 MISSIONS     •     '+profile.xp+' TOTAL XP     •     '+profile.hunt.count+'/5 TREASURES',1760,45,'bold','Arial',cream);
 line(250,1830,1550,1830);
 for(const [x,caption,value] of [[535,'DATE OF OPERATION','25 December 2026'],[1265,'AUTHORISED BY','Zoi']]){
   c.save();c.translate(x-900,0);label(caption,1940,35,'bold','Arial');label(value,2035,60,'italic','Georgia',cream);
   if(x>900)label('The Architect',2100,40);c.restore();
 }
 label('Every adventure led you here.',2220,53,'italic');
 return canvas.toDataURL('image/png');
};
