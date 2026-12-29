'use strict';
window.Duel={
 starter:true,
 start(){return {phase:'practice',tick:0,x:286,op:838,y:0,jump:0,hp:100,life:100,move:'',mode:'idle',age:0,frame:0}},
 command(s,k){return k==='reset'?this.start():s},
 advance(s,a){
   s.tick++;s.x=Math.max(120,Math.min(730,s.x+5*(Number(!!a.right)-Number(!!a.left))));
   if(!s.jump&&a.jump)s.jump=31;
   s.y=Math.round(105*Math.sin(Math.PI*s.jump/32));s.jump=Math.max(0,s.jump-1);
 },
 ticker(fn){let t=0;return dt=>{t+=Math.min(dt,.25)*60;while(t>=1){fn();t--}}}
};
