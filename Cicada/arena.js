'use strict';
cc.game.onStart=function(){
 const mode=new URLSearchParams(location.search).get('step')==='1';
 const {world,hero,canvas,tools,ink,iv,sun,cyan,coral,pink}=Forge;
 let s=Duel.start(),down=new Set(),pending={},scene=new cc.Scene(),layer=new cc.Layer();
 const names={wind:'蓄力',attack:'出招',close:'逼近',daze:'破绽',open:'收招',idle:'靶标'};
 const legend={sweep:'低扫 · 跳',sting:'弧光刺 · 弹',ram:'冲撞 · 弹'};
 const txt=document.getElementById('telemetry');
 scene.addChild(layer);
 const panels=[...document.querySelectorAll('button')];
 function attach(pic,x,y,anchorX=0,anchorY=0){
    const t=new cc.Texture2D();t.initWithElement(pic);t.handleLoadedTexture();
    const o=new cc.Sprite(t);o.setAnchorPoint(anchorX,anchorY);o.setPosition(x,y);layer.addChild(o);return o;
 }
 const bg=world();attach(bg,0,0);
 const sky=canvas(1080,540),shade=tools(sky);
 attach(sky,0,0);
 const body=[canvas(520,272),canvas(520,272)];
 const knights=body.map(pic=>attach(pic,0,0,216/520,19/272));
 knights[1].setScaleX(-1);
 const hud=canvas(1080,540);
 const {p,dot,text,line,rect,poly}=tools(hud);
 const top=attach(hud,0,0);
 const sync=()=>{
    const el=document.querySelector('[data-k=go] span');
    if(el)el.textContent=({ready:'开战',pause:'继续',fight:'重置',between:'下一局',win:'再来',lose:'再来'})[s.phase];
    const pause=document.querySelector('[data-k=pause] span');
    if(pause)pause.textContent=s.phase==='pause'?'继续':'暂停';
 };
 function frame(){
   const t=s.tick;
   shade.p.clearRect(0,0,1080,540);
   for(let k=0;k<79;k++){
     const x=1132-((t*2.75+k*179)%1160),y=((t*6.5+k*73)%431);
     shade.line('#fee1db58',1.25,x,y,x-4,y+10);
   }
   for(let i=0;i<2;i++){
     const x=i?s.op:s.x;
     shade.dot('#160e2cac',x,447,65-(!i?s.y*.18:0),10);
     hero(body[i],s,!!i);
     knights[i].setPosition(x,94+(i?0:s.y));knights[i].setOpacity(!i&&s.inv&&t%4<2?172:255);
   }
   p.clearRect(0,0,1080,540);
   rect('#140e26dc',0,0,1080,78);
   for(let i=0;i<2;i++){
      const col=i?coral:cyan,base=i?1046:34,z=i?-1:1,w=i?s.life:s.hp,points=i?s.loss:s.wins;
      text(i?'绯刃    /    守擂':'苍青    /    你',base,23,21,iv,i?'right':'left');
      text(String(w),base+z*388,23,22,col,i?'left':'right');
      rect('#574159',base,43,z*421,18);rect(col,base,43,z*4.21*w,18);
      for(let k=1;k<10;k++)rect('#1a1732',base+z*k*42.1,43,2,18);
      if(!Duel.starter)for(let k=0;k<2;k++)dot(points>k?sun:'#56425f',base+z*(185+k*22),22,7);
   }
   if(!Duel.starter){
     text('第 '+s.round+' 局',540,21,18,sun);text(Math.ceil(s.clock/60),540,51,34,iv);
     for(let i=0;i<3;i++){
       let u=37+i*49;poly(i<s.charge?sun:'#281a38',u,85,u+42,85,u+35,98,u-7,98);
     }
     if(s.guardWait)rect('#c7e3fa',32,106,134*(1-s.guardWait/32),4);
     if(s.mode==='wind'||s.mode==='attack'){
       const x=Math.max(115,Math.min(967,s.op)),w=Duel.wind[s.kind]-2*(s.round-1);
       rect(ink,x-108,153,216,53);text(legend[s.kind],x,173,23,iv);
       rect('#663452',x-106,194,212,9);rect(s.kind==='sweep'?cyan:sun,x-106,194,212*(s.mode==='attack'?1:s.age/w),9);
     }else if(s.phase==='fight'){
       rect(ink,s.op-52,180,104,35);text(names[s.mode],s.op,198,21,s.mode==='close'?iv:sun);
     }
     if(s.freeze&&s.flashFor){
       let x=(s.op+s.x)/2,y=356-s.y*.5;
       for(let i=0;i<12;i++){
         const a=i*2.399,b=30+i%5*9;
         line(i%2?sun:iv,3,x+Math.cos(a)*22,y+Math.sin(a)*22,x+Math.cos(a)*b,y+Math.sin(a)*b);
       }
     }
     if(s.flashFor&&s.phase==='fight'){rect('#211329eb',390,97,300,44);text(s.flash,540,119,24,sun);}
     if(s.phase==='ready'){
        text('暮 雨 甲 斗 场',543,191,55,ink);text('暮 雨 甲 斗 场',540,187,55,iv);
        rect(ink,403,236,274,38);text('一 对 一     /     三 局 两 胜',540,255,18,sun);
     }else if(s.phase!=='fight'){
        rect('#0d0a2380',0,77,1080,406);rect('#1d152ff2',315,146,450,235);rect(sun,315,146,450,3);
        const title={win:'夺得双旗',lose:'惜败桥头',between:s.flash,pause:'暂停'}[s.phase];
        text(title,540,201,42,iv);
        text('苍青  '+s.wins+'   /   '+s.loss+'  绯刃',540,260,26,sun);
        text(s.phase==='pause'?'按 P 继续   ·   R 重开':s.finish+'     ·     '+(s.phase==='between'?'回车进入下一局':'回车再战'),540,327,21,cyan);
     }
   } else {text('练 习 场',540,199,50,ink);text('起始工程   /   移动与跳跃',540,244,21,ink);}
   rect('#150e25f5',0,482,1080,58);
   text(Duel.starter?'A D  移动      W  跳跃      R  归位':s.phase==='ready'?'点击开战或按 Enter   ·   刺与冲撞在命中前六步弹反，低扫跳起':'K  弹反蓄能     /     W  跃过低扫     /     L  耗两格突刺     /     J  抓破绽连斩',540,510,22,iv);
   top.setOpacity(255);
   txt.textContent=JSON.stringify({engine:cc.ENGINE_VERSION,manual:mode,...s});
 }
 function neutral(){pending={};down.clear();for(const v of panels)v.classList.remove('on');}
 function step(){
    if(s.phase==='fight'||s.phase==='practice'){
      const a={...pending,left:down.has('left'),right:down.has('right')};
      if(!s.freeze)pending={};
      Duel.advance(s,a);
      if(s.phase==='between'||s.phase==='win'||s.phase==='lose'){neutral();sync();}
    }
 }
 const tick=Duel.ticker(step);
 function act(k){
    if(['reset','pause','go'].includes(k)){
        if(k==='go'&&s.phase==='fight')k='reset';
        neutral();s=Duel.command(s,k);sync();frame();return;
    }
    if(s.phase!=='fight'&&s.phase!=='practice')return;
    if(k==='right'||k==='left')down.add(k);else pending[k]=true;
 }
 const map={65:'left',68:'right',87:'jump',74:'jab',75:'guard',76:'burst',80:'pause',82:'reset',13:'go'};
 const held=new Set();
 cc.eventManager.addListener({event:cc.EventListener.KEYBOARD,
   onKeyPressed(code){
     if(held.has(code))return;
     held.add(code);
     if(mode&&[39,32,190].includes(code)){let n=code===39?1:code===32?10:60;while(n--)step();frame();return;}
     if(map[code])act(map[code]);
   },onKeyReleased(code){held.delete(code);down.delete(map[code]);}},layer);
 for(const el of panels){
   const k=el.dataset.k;
   el.addEventListener('pointerdown',e=>{
     e.preventDefault();el.setPointerCapture(e.pointerId);act(k);el.classList.add('on');
   });
   for(const name of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(name,()=>{down.delete(k);el.classList.remove('on')});
 }
 window.addEventListener('blur',()=>{held.clear();neutral();if(s.phase==='fight')act('pause');});
 window.addEventListener('keydown',e=>{if([32,39,190,13].includes(e.keyCode))e.preventDefault()});
 layer.update=function(dt){
   if(!mode&&(s.phase==='fight'||s.phase==='practice')){tick(dt);frame();}
 };
 cc.director.runScene(scene);layer.scheduleUpdate();sync();frame();
 const board=document.getElementById('arena');board.focus({preventScroll:true});
 window.addEventListener('pointerdown',()=>board.focus({preventScroll:true}));
};
cc.game.run();
