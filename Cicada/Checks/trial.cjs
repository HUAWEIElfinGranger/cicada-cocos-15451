'use strict';
const D=require('../Reference/rules.js'),strict=require('node:assert/strict');
const {plan}=require('./skill.cjs');
let total=0;
function check(got,want,why){strict.deepEqual(got,want,why);total++;}
function trial(at,op='guard',last=148){
 const s=D.bout();
 for(let i=1;i<=last;i++)D.advance(s,i===at?{[op]:true}:{});
 return s;
}
for(const [at,hp,count]of [[0,86,0],[123,86,0],[124,97,0],[135,97,0],[136,100,1],[141,100,1],[142,86,0]]){
 const s=trial(at);check([s.hp,s.parries],[hp,count],'first sting input '+at);
}
for(const i of [126,127,128,129]){
 const s=trial(i,'burst',140);check(s.bursts,0,'no free burst');
}
let s=trial(136,'guard',141);
check([s.charge,s.mode,s.freeze],[2,'daze',5],'counter stun');
const tmp=s.tick;
for(let i=0;i<5;i++)D.advance(s);
check(s.tick,tmp,'freeze interval');
for(let i=1;i<=6;i++)D.advance(s,{burst:i===1});
check([s.life,s.charge],[100,0],'spend on commit');
for(let i=0;i<12;i++)D.advance(s);
check([s.life,s.bursts],[68,1],'one cut only');
s=D.command(s,'pause');const old=JSON.stringify(s);
for(let i=0;i<100;i++)D.advance(s,{jab:true});
check(JSON.stringify(s),old,'pause');
check(D.command(s,'reset'),D.start(),'reset');
const q=D.bout();
for(let i=0;i<60;i++)D.advance(q,{right:true});
check(q.op-q.x,120,'pushboxes');
for(let i=0;i<20;i++)D.advance(q,{right:true});
check([q.op-q.x,q.hp],[153,86],'pushback');
for(let i=0;i<130;i++)D.advance(q,{left:true});
check(q.x,120,'left wall');
const sweep=D.bout(2);
for(let i=0;i<125;i++)D.advance(sweep,{guard:i===121});
check([sweep.hp,sweep.parries],[83,0],'sweep beats guard');
const dodge=D.bout(2);
for(let i=0;i<125;i++)D.advance(dodge,{jump:i===114});
check([dodge.hp,dodge.evades],[100,1],'jump beats sweep');
for(const [i,gold]of [[1,[389,359,2,3]],[2,[316,291,1,2]],[3,[453,419,2,4]]]){
 const p=plan(D,i);
 check([p.total,p.expected.tick,p.expected.parries,p.expected.bursts],gold,'reference route '+i);
 for(const rate of [30,60,144]){
   const game=D.bout(i);let t=0;
   const events=new Map(p.ops.map(o=>[o.frame,o.op]));
   const advance=D.ticker(()=>{
      if(t>=p.total)return;
      D.advance(game,events.has(t)?{[events.get(t)]:true}:{});t++;
   });
   for(let k=0;k<rate*9;k++)advance(1/rate);
   check([game.tick,game.life,game.hp,game.wins],[gold[1],0,100,1],'route '+i+' at '+rate);
 }
}
for(let i=0;i<2;i++){
 const x=D.bout();x.clock=1;x.hp=i?100:98;x.life=98;D.advance(x);
 check([x.wins,x.loss],[i,1-i],'timeout');
}
let lose=D.start();
for(let r=1;r<=2;r++){
 lose=D.command(lose,'go'); for(let i=0;i<1200;i++)D.advance(lose);
 check([lose.loss,lose.phase],[r,r===1?'between':'lose'],'idle match');
}
for(let seed=1;seed<=40;seed++){
 const x=D.bout(1+seed%3);let n=seed;
 for(let j=0;j<750;j++){
  n=(n*16807)%2147483647;
  D.advance(x,{right:!!(n&1),left:!!(n&2),jab:n%13===0,guard:n%19===0,jump:n%31===0,burst:n%23===0});
  check(x.hp>=0&&x.life>=0&&x.op-x.x>=120&&x.x>=120&&x.op<=960&&x.charge>=0&&x.charge<=3&&x.y>=0&&x.y<=105&&x.clock>=0,true,'seed '+seed+' step '+j);
 }
}
console.log('CICADA_PASS',total,'assertions / 40 input streams / 3 rounds x 3 rates');
