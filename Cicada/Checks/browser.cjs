'use strict';
const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url'),eq=require('node:assert/strict');
const D=require('../Reference/rules.js'),{plan}=require('./skill.cjs');
const root=path.dirname(__dirname),out=path.resolve(process.argv[2]||path.join(root,'LocalTests'));
fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[];
let current;
async function run(b,name,w,h,mobile=false,auto=false,starter=false){
 const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1,offline:true});
 const page=await ctx.newPage();current=page;
 page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>errors.push(r.url().split('/').pop()));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 page.on('response',r=>{if(r.status()>=400)errors.push('HTTP '+r.status())});
 page.setDefaultTimeout(20000);
 const src=path.join(root,starter?'Starter':'Reference','index.html');
 await page.goto(pathToFileURL(src).href+(auto?'':'?step=1'));
 const state=async()=>JSON.parse(await page.locator('#telemetry').textContent());
 const snap=async k=>page.screenshot({path:path.join(out,name+'-'+k+'.png'),animations:'disabled'});
 const press=async k=>page.keyboard.press(k);
 const tap=k=>page.locator('[data-k="'+k+'"]').tap();
 const steps=async n=>{for(const [k,v]of [['.',60],['Space',10],['ArrowRight',1]])while(n>=v){await press(k);n-=v;}};
 const read=async()=>{const v=await state();checks.push([name,v.phase,v.tick,v.hp,v.life,v.wins,v.loss,v.parries,v.bursts]);return v};
 await page.waitForFunction(()=>document.querySelector('#telemetry')?.textContent.includes('engine'));
 eq.equal((await state()).engine,'Cocos2d-JS v3.6');
 await snap('open');
 for(const el of await page.locator('button').all()){
  const q=await el.boundingBox();eq.ok(q&&q.x>=-.5&&q.x+q.width<=w+.5&&q.y>=-.5&&q.y+q.height<=h+.5);
 }
 if(starter){
    await page.keyboard.down('d');await steps(10);await page.keyboard.up('d');eq.equal((await state()).x,336);
    await press('w');await steps(10);eq.ok((await read()).y>50);await snap('jump');
    await press('r');eq.equal((await state()).x,286);
 }else if(auto){
    if(mobile)await tap('go');else await press('Enter');
    await page.waitForFunction(()=>JSON.parse(document.getElementById('telemetry').textContent).tick>=4);
    if(mobile)await tap('jump');else await press('w');
    await page.waitForFunction(()=>JSON.parse(document.getElementById('telemetry').textContent).y>20);
    if(mobile)await tap('pause');else await press('p');
    const p=await read();eq.equal(p.phase,'pause');await snap('pause');
    if(mobile)await tap('pause');else await press('p');
    await page.waitForFunction(t=>JSON.parse(document.getElementById('telemetry').textContent).tick>t,p.tick);
    if(mobile)await tap('go');else await press('r');
    eq.equal((await read()).phase,'ready');
 }else if(mobile){
    await tap('go');await steps(137);await tap('guard');await steps(4);eq.equal((await read()).parries,1);
    await steps(5);await tap('burst');await steps(7);eq.equal((await read()).life,68);await snap('burst');
    await tap('pause');const old=await state();await steps(60);eq.deepEqual(await state(),old);await tap('pause');await tap('go');eq.equal((await state()).phase,'ready');
 }else{
    await press('Enter');await steps(130);await snap('telegraph');await press('p');let old=await state();
    await press('k');await steps(60);eq.deepEqual(await read(),old);
    await press('p');await steps(11);eq.equal((await read()).hp,86);await snap('hit');
    await press('r');eq.equal((await state()).phase,'ready');
    for(const n of [1,2]){
       await press('Enter');let f=0;
       const route=plan(D,n);
       for(const event of route.ops){
          await steps(event.frame-f);f=event.frame;
          if(n===1&&f===146){eq.equal((await read()).parries,1);await snap('parry');}
          await press({guard:'k',jab:'j',burst:'l',jump:'w'}[event.op]);
          if(n===1&&f===146){await steps(7);f+=7;eq.equal((await read()).life,68);await snap('burst');}
       }
       await steps(route.total-f);
       let now=await read();eq.equal(now.wins,n);eq.equal(now.hp,100);eq.equal(now.life,0);
       eq.equal(now.tick,n===1?359:291);
       eq.equal(now.phase,n===1?'between':'win');await snap('win'+n);
    }
    for(let i=1;i<=2;i++){
      await press('Enter');await steps(1200);const loss=await read();eq.equal(loss.loss,i);
      eq.equal(loss.phase,i===2?'lose':'between');
    }
    await snap('lose');await press('r');const back=await read();eq.equal(back.wins+back.loss+back.tick,0);
 }
 eq.deepEqual(errors,[]);console.log('PASS',name,checks.at(-1));await ctx.close();
}
(async()=>{const b=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking','--disable-gpu']});
try{
 await run(b,'desktop',1024,600);
 await run(b,'wide',844,390,true);
 await run(b,'tall',390,844,true);
 await run(b,'realtime',1180,700,false,true);
 await run(b,'starter',1024,600,false,false,true);
 fs.writeFileSync(path.join(out,'browser.json'),JSON.stringify({version:b.version(),checks,errors},null,2));
 console.log('BROWSER PASS',checks.length,b.version());
}catch(e){if(current&&!current.isClosed())await current.screenshot({path:path.join(out,'error.png')}).catch(()=>{});console.error(e);process.exitCode=1;}
finally{await b.close()}})()
