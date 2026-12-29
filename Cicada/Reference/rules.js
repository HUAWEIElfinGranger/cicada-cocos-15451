// Pure 60 Hz simulation. Positions are integral stage units, height is above the bridge.
(function(root){
'use strict';
const patterns=[
 ['sting','sweep','sting','ram','sweep'],
 ['sweep','ram','sting','sting','ram','sweep'],
 ['ram','sweep','sting','sweep','ram','sting']
];
const wind={sting:30,sweep:38,ram:46};
const span={sting:152,sweep:185,ram:185};
const power={sting:14,sweep:17,ram:23};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function bout(round=1,wins=0,loss=0){
 return {round,wins,loss,phase:'fight',tick:0,clock:3600,x:252,y:0,jump:0,hp:100,charge:0,
  op:828,life:100,mode:'close',kind:'',age:0,seq:0,spent:false,move:'',frame:0,hit:false,
  chain:0,grace:0,stun:0,inv:0,guardWait:0,freeze:0,flash:'',flashFor:0,stamp:0,
  punches:0,parries:0,bursts:0,hits:0,evades:0,blocks:0,finish:''};
}
const start=()=>({...bout(),phase:'ready'});
function command(s,key){
 if(key==='reset')return start();
 if(key==='pause' && (s.phase==='fight'||s.phase==='pause')){
   s.phase=s.phase==='fight'?'pause':'fight';return s;
 }
 if(key==='go'){
   if(s.phase==='ready')return bout();
   if(s.phase==='between')return bout(s.round+1,s.wins,s.loss);
   if(s.phase==='win'||s.phase==='lose')return bout();
   if(s.phase==='pause')s.phase='fight';
 }
 return s;
}
function note(s,msg){s.flash=msg;s.flashFor=31;s.stamp++;}
function enter(s,mode){s.mode=mode;s.age=0;}
function resolve(s){
 let victory=s.life===0 || (s.hp>0 && s.hp>s.life);
 if(victory)s.wins++;else s.loss++;
 s.finish=s.life===0||s.hp===0?'击倒':s.hp===s.life?'同分守擂':'时间到';
 s.phase=s.wins===2?'win':s.loss===2?'lose':'between';
 s.flash=victory?'本局夺旗':'本局失守';s.flashFor=0;
}
function act(s,name){
 s.move=name;s.frame=0;s.hit=false;
 if(name==='guard') s.guardWait=32;
 if(name==='burst'){s.charge-=2;s.inv=15;s.bursts++;}
}
function advanceEnemy(s){
 s.age++;
 const gap=s.op-s.x;
 if(s.mode==='close'){
    if(gap>137) s.op-=Math.min(3+s.round,gap-137);
    else if(s.age>=15){
      const deck=patterns[s.round-1];
      s.kind=deck[s.seq++%deck.length];s.spent=false;enter(s,'wind');
    }
 }else if(s.mode==='wind'&&s.age>=wind[s.kind]-2*(s.round-1)) enter(s,'attack');
 else if(s.mode==='attack'){
    if(s.kind==='ram' && s.age<5) s.op-=11;
    if(s.age>=6)enter(s,'open');
 }else if(s.mode==='open'&&s.age>=32-(s.round-1)*3)enter(s,'close');
 else if(s.mode==='daze'&&s.age>=42)enter(s,'close');
}
function settlePlayer(s){
 const f=s.frame,gap=s.op-s.x;
 const jab=s.move==='jab'&&f>=5&&f<=8, burst=s.move==='burst'&&f>=7&&f<=12;
 if(s.hit||(!jab&&!burst)||gap>(jab?156:218)||s.y>83)return;
 s.hit=true;
 const vulnerable=s.mode==='daze'||s.mode==='open';
 const high=s.y>=33;
 if(burst){
    s.life=Math.max(0,s.life-32);s.op+=24;enter(s,'daze');s.chain=0;s.freeze=6;note(s,'裂甲突刺  32');return;
 }
 if(!vulnerable&&!high){
    s.life=Math.max(0,s.life-3);s.op+=4;s.freeze=2;note(s,'甲壳格挡  3');return;
 }
 s.chain=s.grace?Math.min(3,s.chain+1):1;s.grace=34;
 const amount=high?16:10+s.chain*3;
 s.life=Math.max(0,s.life-amount);
 s.charge=Math.min(3,s.charge+1);s.op+=10;s.punches++;s.freeze=3;
 note(s,high?'凌空斩  16':s.chain+' 连击  '+amount);
}
function settleEnemy(s){
 if(s.mode!=='attack'||s.spent||s.op-s.x>span[s.kind])return;
 if(s.inv)return;
 if(s.y>=(s.kind==='sweep'?24:92)){
    s.spent=true;s.evades++;s.charge=Math.min(3,s.charge+1);note(s,'越过锋线  +1');return;
 }
 if(s.move==='guard'&&s.frame<=6&&s.kind!=='sweep'){
    s.spent=true;s.parries++;s.charge=Math.min(3,s.charge+2);s.move='';s.freeze=5;enter(s,'daze');note(s,'弹开  +2');return;
 }
 const block=s.move==='guard'&&s.kind==='sting';
 const amount=block?3:power[s.kind];
 s.hp=Math.max(0,s.hp-amount);s.x-=block?8:33;s.stun=block?6:14;
 s.inv=s.stun+2;s.spent=true;s.chain=0;s.grace=0;s.move='';s.freeze=block?2:5;
 if(block)s.blocks++;else s.hits++;
 note(s,block?'挡住  -3':'受击  -'+amount);
}
function advance(s,a={}){
 if(s.phase!=='fight')return;
 if(s.freeze){s.freeze--;return;}
 const oldX=s.x,oldOp=s.op;
 s.tick++;s.clock--;
 for(const k of ['stun','inv','guardWait','grace','flashFor']) if(s[k]>0)s[k]--;
 if(!s.grace)s.chain=0;
 if(s.move&&s.frame>=({jab:18,guard:18,burst:27})[s.move]){s.move='';s.frame=0;}
 if(!s.stun){
   if(a.jump&&s.y===0&&s.move!=='guard'){s.jump=31;}
   if(!s.move){
     if(a.burst&&s.charge>=2) act(s,'burst');
     else if(a.guard&&!s.guardWait&&!s.y&&!s.jump)act(s,'guard');
     else if(a.jab)act(s,'jab');
     else if(a.burst)note(s,'需两格光能');
   }
   if(!s.move||s.move==='jab')s.x+=(Number(!!a.right)-Number(!!a.left))*(s.move?3:5);
   if(s.move==='burst'&&s.frame<7)s.x+=11;
   if(s.move)s.frame++;
 }
 if(s.jump){const n=32-s.jump;s.y=Math.round(105*4*n*(32-n)/1024);s.jump--;}else s.y=0;
 advanceEnemy(s);
 s.op=clamp(s.op,240,960);s.x=clamp(s.x,120,s.op-120);
 settlePlayer(s);
 settleEnemy(s);
 s.op=clamp(s.op,240,960);s.x=clamp(s.x,120,s.op-120);
 s.walk=s.x-oldX;s.stride=s.op-oldOp;
 if(!s.hp||!s.life||!s.clock)resolve(s);
}
function ticker(step){
 let debt=0;
 return function(dt){
    debt+=Math.min(.25,Math.max(0,dt))*60;
    while(debt>=1-1e-7){step();debt--;}
 };
}
const api={start,bout,command,advance,ticker,wind,patterns,span};
if(typeof module==='object')module.exports=api;
else root.Duel=api;
})(globalThis);
