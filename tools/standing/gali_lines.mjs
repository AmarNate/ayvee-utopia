// her own lines on the sketch, by the stepped clock, small: the test machine has no card, so the timed list cannot draw her
process.env.AVPORT='8177';process.env.AVBUILD=process.argv[2]||new URL('../../preview/index.html',import.meta.url).pathname;
const {startBrowser,startServer,open,BUILD}=await import('../lib.mjs');
const b=await startBrowser(),srv=await startServer(BUILD);let bad=0;const say=(n,ok,g)=>{if(!ok)bad++;console.log(ok?'PASS':'FAIL',n,g)};
const p=await open(b,srv.url+'/build.html',{size:{width:480,height:270},proven:true,init:()=>{window.__byHand=true}});
await p.evaluate(()=>{const N=1024;actx={sampleRate:48000,state:'running',resume(){}};analyser={fftSize:2048,frequencyBinCount:N,getByteFrequencyData:AnalyserNode.prototype.getByteFrequencyData,context:{sampleRate:48000}};freq=new Uint8Array(N);threadListen=()=>{};paused=false;mic=true;arcReset(true)});
const run=(ms)=>p.evaluate((ms)=>{const d=window.__d||(window.__d=[glRays,glScene]);glRays=glScene=()=>{};window.__pass(Math.max(0,ms-20));[glRays,glScene]=d;window.__pass(20)},ms);
const pic=()=>p.evaluate(()=>{const k=document.createElement('canvas');k.width=240;k.height=135;const g=k.getContext('2d',{willReadFrequently:true});g.drawImage(c,0,0,240,135);return Array.from(g.getImageData(0,0,240,135).data)});
const apart=(a,z)=>{let s=0;for(let i=0;i<a.length;i++)s+=Math.abs(a[i]-z[i]);return s/a.length};
await p.evaluate(()=>document.querySelector('#shapes [data-shape=tyde]').click());await run(3000);
say('she stands, from her button',await p.evaluate(()=>shape==='tyde'&&cardStands('tyde')),'');
// still picture, one switch at a time
const draw=()=>p.evaluate(()=>{const d=dt;dt=0;galiFrame();dt=d});
await p.evaluate(()=>{for(let i=0;i<8;i++)gbDrop(-1+i*.3,-.5+i*.1,-.3,0,0,0,.08,1);highs=1});
await draw();const base=await pic();await draw();const same=apart(base,await pic());
for(const l of ['gwater','gfish','gfoam','glints','gflowers','glights']){await p.evaluate(l=>{LY[l]=false},l);await draw();const d=apart(base,await pic());await p.evaluate(l=>{LY[l]=true},l);say('Layers: '+l+' off changes the picture',d>same+0.002,d.toFixed(3)+' (still: '+same.toFixed(4)+')')}
await draw();say('all back on: the same picture',apart(base,await pic())<=same+0.02,'');
await p.evaluate(()=>{GB.drops.length=0});
const poke=await p.evaluate(()=>{const n=GB.drops.length;const m=GB.node[1];c.dispatchEvent(new PointerEvent('pointerdown',{clientX:cx+m.x*R,clientY:cy-m.y*R}));return [GB.giggle,GB.drops.length-n]});say('a tap on her: she giggles, drops fly',poke[0]===1&&poke[1]===3,poke.join(' '));
await p.evaluate(()=>{you.charges=3;echoUI();window.dispatchEvent(new KeyboardEvent('keydown',{key:'f'}));document.dispatchEvent(new KeyboardEvent('keydown',{key:'f',bubbles:true}))});await run(3000);
const f=await p.evaluate(()=>({on:ff.on,left:you.charges,is:gbPelvy().is,swell:+GB.swell.toFixed(2)}));say('F: one stack, Pelvy inside, she swells',f.on&&f.left===2&&f.is>0.95&&f.swell>0.5,JSON.stringify(f));
await run(19000);say('the Focus ends and gives him back',await p.evaluate(()=>!ff.on&&gbPelvy().is===0),'');
say('a song pulse reaches her belly',await p.evaluate(()=>Math.abs(GB.node[1].vy)+Math.abs(GB.node[1].vx)>0.02),'');
await p.evaluate(()=>{CARD.gl.getExtension('WEBGL_lose_context').loseContext()});await new Promise(r=>setTimeout(r,300));await run(200);
say('the card is lost: the flat Gali stands in',await p.evaluate(()=>!cardStands('tyde'))&&!p.errs.length,p.errs.join('|'));
for(const s of ['bode','hinge','cyn','tyde']){await p.evaluate(s=>document.querySelector('#shapes [data-shape='+s+']').click(),s);await run(500)}
say('all four, one after another: no page error',!p.errs.length,p.errs.slice(0,2).join('|'));
const q=await open(b,srv.url+'/build.html',{size:{width:480,height:270},proven:true});say('no graphics card: the flat Gali, by itself',await q.evaluate(()=>!cardStands('tyde')),'');
console.log(bad?bad+' FAIL':'all pass');await b.close();srv.close();process.exit(0);
