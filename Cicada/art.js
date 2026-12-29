// All artwork is drawn here. Cocos sprites use the generated RGBA surfaces as textures.
'use strict';
window.Forge=(()=>{
 const ink='#100f29',iv='#fff1cd',sun='#ffd47b',cyan='#63efda',coral='#ff765b',pink='#ffad9e';
 const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
 function tools(c){
  const p=c.getContext('2d');p.lineCap=p.lineJoin='round';
  const poly=(fill,...args)=>{p.fillStyle=fill;p.beginPath();for(let i=0;i<args.length;i+=2)p.lineTo(args[i],args[i+1]);p.closePath();p.fill()};
  const rect=(f,...v)=>{p.fillStyle=f;p.fillRect(...v)};
  const dot=(col,x,y,a,b=a)=>{p.fillStyle=col;p.beginPath();p.ellipse(x,y,a,b,0,0,Math.PI*2);p.fill()};
  const line=(col,r,x,y,a,b)=>{p.strokeStyle=col;p.lineWidth=r;p.beginPath();p.moveTo(x,y);p.lineTo(a,b);p.stroke()};
  const arc=(col,r,x,y,w,start,end)=>{p.strokeStyle=col;p.lineWidth=r;p.beginPath();p.arc(x,y,w,start,end);p.stroke()};
  const text=(s,x,y,size,color=iv,align='center')=>{p.fillStyle=color;p.textAlign=align;p.textBaseline='middle';p.font='bold '+size+'px "Microsoft YaHei",sans-serif';p.fillText(s,x,y)};
  return {p,poly,rect,dot,line,text,arc};
 }
 function world(){
  const pic=canvas(1080,540),{p,poly,dot,rect,line,arc}=tools(pic);
  const g=p.createLinearGradient(0,0,0,455);
  g.addColorStop(0,'#271846');g.addColorStop(.48,'#bf586a');g.addColorStop(.83,'#ffa971');g.addColorStop(1,'#743d63');
  rect(g,0,0,1080,540);
  for(let i=0;i<115;i++)dot('#ffd89788',(i*257+41)%1080,38+i*79%196,1.3-i%4*.25);
  dot('#ffce87',540,230,104);dot('#ffe6a5',540,229,90);
  arc('#ffdc80aa',1,540,230,118,0,Math.PI*2);
  for(let i=0;i<20;i++){
   let x=(i*387)%1150-60,y=154+(i*93)%133;
   rect('#ffae8799',x,y,100+i%5*37,2);rect('#ffae8755',x+17,y+6,181,4);
  }
  for(let k=0;k<3;k++){
   let col=['#a7435a','#783959','#422349'][k];
   for(let i=0;i<13;i++){
    let x=i*97-15,y=234+k*53+Math.sin(4*i+k)*33;
    poly(col,x-174,387,x-71,y+22,x-12,y,x+5,y+11,x+37,y+7,x+135,387);
   }
  }
  function tower(x,y,r,d){
   p.save();p.translate(x,y);p.scale(r,r);
   for(let i=0;i<4;i++){
    let w=29+i*9,t=47*i;
    rect(d,-w*.63,t-4,w*1.26,57);
    for(let q=-2;q<=2;q++)rect(i%2?'#fa886a':'#ffbf69',q*w*.22-2,t+12,4,14);
    poly(d,-w*1.46,t-15,-w*.75,t-8,0,t-32,w*.75,t-8,w*1.46,t-15,w,t+6,-w,t+6);
    line('#ec926b',2,-w,t+6,w,t+6);
   }
   line(d,4,0,-64,0,0);dot(d,0,-59,5);
   p.restore();
  }
  for(const side of [-1,1]){
   const xx=540+side*345;
   tower(xx,205,1,'#2e1c42');tower(xx+side*128,228,.88,'#281839');
   tower(xx-side*144,292,.63,'#512445');
  }
  rect('#422447',0,371,1080,68);
  for(let i=0;i<163;i++){
    let x=i*487%1080;rect(Math.abs(x-540)<140?'#f8a877':'#895178',x,373+(i*13)%57,i%17+4,2);
  }
  for(let i=0;i<=12;i++){
   let x=20+i*87;
   rect('#211635',x-5,388,10,56);
   poly('#402042',x-10,390,x,379,x+10,390);dot(sun,x,379,3);
  }
  rect('#20152e',0,398,1080,7);
  for(const side of [-1,1]){
   p.save();
   p.translate(side<0?0:1080,0);p.scale(side<0?1:-1,1);
   poly('#170f2a',0,0,344,0,276,53,102,82,54,122,27,350,0,419);
   for(let i=0;i<14;i++) {
      let x=35+19*i;line('#221234',4,x,56,x+37,49-i%4*7);
      dot('#2a1636',x,70+i%3*5,43-i,24);
   }
   for(let i=0;i<3;i++){
     let x=65+i*97,y=158-(i%2)*43,r=1-i*.21;
     line('#21132e',2,x,25,x,y);dot('#ff6939',x,y,23*r,34*r);dot('#ffae53',x,y,14*r,30*r);dot('#ffe196',x,y,6*r,28*r);
     for(const k of [-1,1])rect('#29112a',x-11*r,y+29*r*k,22*r,6*r);
     line('#ffaf41',2,x,y+31*r,x,y+54*r);
     rect('#ec4e38',x-3,y+52*r,6,13);
   }
   p.restore();
  }
  rect('#140f27',0,436,1080,105);rect('#bf665e',0,437,1080,6);rect('#ffd893',0,442,1080,2);
  for(let i=-6;i<=6;i++)poly('#39213c',535+i*102,448,634+i*102,448,650+i*151,540,505+i*151,540);
  for(const y of [463,492,529])rect('#24172c',0,y,1080,3);
  return pic;
 }
 function hero(c,state,bot){
  const {p,poly,dot,rect,line,arc}=tools(c);
  const color=bot?coral:cyan,coat=bot?'#9d2736':'#137278',trim=bot?'#ea5437':'#23b1ac';
  const t=state.tick,off=bot?state.age:state.frame;
  let mode=bot?state.mode:state.move;
  let crouch=bot&&state.kind==='sweep'&&['wind','attack'].includes(mode);
  let tired=bot?mode==='daze':state.stun>0;
  const hit=mode==='attack'||(mode==='jab'&&off>=4&&off<=10)||mode==='burst';
  const guard=mode==='guard',wind=mode==='wind';
  const high=!bot&&state.y>0;
  const bob=Math.sin(.115*t+(bot?1.2:0))*3;
  // The arena is 1080 wide. Keep both tails inside on recoil and the
   // extended lance clear of the far edge. Combat coordinates do not move.
   const rear=bot?1080-state.op:state.x;
   const front=1080-rear;
   const lean=tired?-Math.min(17,Math.max(0,rear-118)):
     hit?Math.min(12,Math.max(0,front-(mode==='burst'?235:197))):wind?-Math.min(8,Math.max(0,rear-118)):0,low=tired?22:crouch?24:guard?12:bob;
  p.clearRect(0,0,c.width,c.height);p.save();p.translate(216,253);
  // Stylised sealed beetle helmet, two eyes, two horns, collar, four cuffed limbs.
  for(const k of [-1,1]){
   const beat=(bot?state.stride:state.walk)?Math.sin(.27*t)*k:0;
   let x=k*34+(high?-6:0)+beat*10,y=high?(k===1?-22:-9):Math.min(0,beat*11);
   line(ink,23,lean*.4,-51+low,x,-15+y);line(coat,14,lean*.4,-51+low,x,-15+y);
   dot(ink,x,-8+y,22,9);dot(trim,x+3,-10+y,17,6);rect(ink,x-17,y-5,36,5);
  }
  p.translate(lean,low);
  // Two loose tails, always attached at the same scarf knot.
  for(const k of [-1,1]){
   const b=Math.sin(.15*t+k)*7;
   poly(trim,-20,-106,-79,-116+k*12+b,-114,-94+k*16+b,-84,-98+k*14+b,-94,-82+k*14+b,-36,-90,-13,-92);
  }
  dot(ink,-20,-77,39,50);dot(coat,-23,-80,30,42);
  arc(color,3,-22,-87,22,3.4,5.7);
  poly(ink,-26,-105,26,-100,32,-48,2,-29,-32,-42);
  poly(trim,-21,-94,19,-91,23,-56,1,-40,-23,-52);
  for(let i=0;i<3;i++){line(ink,5,-16,-82+i*12,17,-79+i*12);dot(sun,7,-81+i*12,3);}
  // Fixed helmet construction, only pose changes.
  p.save();p.translate(4,tired?-108:-122);p.rotate(tired?-.19:wind?.1:0);
  for(const k of [-1,1]){
   let hx=k<0?-26:16;
   poly(ink,hx-10,-24,hx-14,-54,hx+7,-78,hx-1,-54,hx+11,-24);
   line(sun,4,hx-8,-48,hx+2,-65);
  }
  dot(ink,0,0,51,44);dot(trim,-2,-6,44,36);dot(color,-10,-17,31,19);
  poly(coat,-47,0,-5,-30,49,-1,58,7,20,11,-44,9);
  dot(ink,10,8,39,26);
  for(let k=0;k<2;k++){
   if(tired)line(iv,4,1+26*k,9,10+26*k,5);
   else dot(iv,5+k*26,6,5,10);
  }
  poly(sun,9,-39,19,-25,10,-15,0,-25);line(trim,5,-17,28,19,30);
  dot(ink,-34,5,14);dot(sun,-34,5,8);dot(coat,-34,5,4);
  p.restore();
  const reach=hit?(mode==='burst'?147:bot?105:95):wind?-37:guard?49:39;
  const yy=crouch?-40:guard?-93:hit?-71:wind?-89:-81;
  line(ink,19,-25,-83,-53,-60);dot(ink,-54,-61,17);dot(trim,-54,-61,12);
  if(hit){
    let r=mode==='burst'?146:95;
    arc(color,12,15,-84,r,-1,.93);arc(iv,4,19,-84,r+5,-1.16,.76);
  }
  line(ink,22,-10,-86,reach,yy);line(coat,14,-10,-86,reach,yy);
  dot(ink,reach,yy,18);dot(color,reach,yy,12);
  p.save();p.translate(reach,yy);p.rotate(guard?-1.4:hit?.16:wind?-2.08:-.95);
  line(ink,11,-20,0,44,0);line(sun,5,-17,0,37,0);
  poly(ink,19,-16,62,-16,83,-3,43,7,19,4);
  poly(iv,23,-11,62,-11,76,-4,27,2);line(sun,5,19,-13,19,9);p.restore();
  if(guard)arc(off<=6?iv:color,6,2,-83,78,-1.01,1.01);
  p.restore();
 }
 return {world,hero,canvas,tools,ink,iv,sun,cyan,coral,pink};
})();
