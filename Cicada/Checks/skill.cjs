'use strict';
// Fixed control strategy. Only legal inputs and observation of telegraphs.
function decide(s){
 const a={};
 if(s.freeze||s.stun||s.move)return a;
 if(s.mode==='wind'){
   const wind={sting:30,sweep:38,ram:46}[s.kind]-2*(s.round-1);
   if(s.kind==='sweep'&&s.age===wind-11)a.jump=true;
   if(s.kind!=='sweep'&&s.age===wind-4)a.guard=true;
 }else if(s.charge>=2&&s.op-s.x<222)a.burst=true;
 else if(['daze','open'].includes(s.mode)&&s.op-s.x<=156)a.jab=true;
 return a;
}
function plan(D,round){
 const s=D.bout(round);const ops=[];
 let frame=0;
 while(s.phase==='fight'&&frame<4500){
   let a=decide(s);
   if(Object.keys(a).length)ops.push({frame,op:Object.keys(a)[0]});
   D.advance(s,a);frame++;
 }
 return {ops,total:frame,expected:s};
}
module.exports={decide,plan};
if(require.main===module){
 for(let n=1;n<=3;n++)console.log(plan(require('../Reference/rules.js'),n));
}
