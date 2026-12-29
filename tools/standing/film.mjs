// films the real app: its own ears hear the test song (read from the file, step by step), everything else is hers
//   node film.mjs W H fps from to out.mp4 [stills: t,t,t]
//   song.wav in the folder it is run from: one channel, 48000 a second. FIRE: the second a Focus starts, STACKS: on how many. TAG: a name for the stills
import fs from 'node:fs';import {spawn} from 'node:child_process';
process.env.AVBUILD=process.env.AVBUILD||new URL('../../preview/index.html',import.meta.url).pathname;process.env.AVPORT=process.env.AVPORT||'8155';
const {startBrowser,startServer,open,BUILD}=await import('../lib.mjs');
const [,,W,H,fps,from,to,out,stills]=process.argv;const F=+fps,FIRE=+(process.env.FIRE||1e9),STACKS=+(process.env.STACKS||1);const full=[];
const b=await startBrowser(),srv=await startServer(BUILD);
const p=await open(b,srv.url+'/build.html',{size:{width:+W,height:+H},proven:true,init:process.env.FLAT?()=>{}:()=>{window.__byHand=true}});
const wav=fs.readFileSync('song.wav').subarray(44).toString('base64');
await p.evaluate(w=>{window.__who=w},process.env.WHO||'bode');await p.evaluate(({wav})=>{
  const raw=atob(wav),n=raw.length/2,pcm=new Float32Array(n);for(let i=0;i<n;i++){let v=raw.charCodeAt(2*i)|(raw.charCodeAt(2*i+1)<<8);if(v>32767)v-=65536;pcm[i]=v/32768}
  const N=2048,win=new Float32Array(N).map((_,i)=>0.42-0.5*Math.cos(2*Math.PI*i/N)+0.08*Math.cos(4*Math.PI*i/N)),sm=new Float32Array(N/2),re=new Float32Array(N),im=new Float32Array(N);
  window.__song=()=>performance.now()/1000-window.__t0;
  function fft(){for(let i=1,j=0;i<N;i++){let k=N>>1;for(;j&k;k>>=1)j^=k;j^=k;if(i<j){[re[i],re[j]]=[re[j],re[i]]}}
    for(let L=2;L<=N;L<<=1){const a=-2*Math.PI/L,h=L>>1;for(let i=0;i<N;i+=L)for(let k=0;k<h;k++){const c=Math.cos(a*k),s=Math.sin(a*k),x=re[i+k+h]*c-im[i+k+h]*s,y=re[i+k+h]*s+im[i+k+h]*c;re[i+k+h]=re[i+k]-x;im[i+k+h]=im[i+k]-y;re[i+k]+=x;im[i+k]+=y}}}
  const fake={fftSize:N,frequencyBinCount:N/2,getByteFrequencyData(a){const e=Math.floor(window.__song()*48000);im.fill(0);for(let i=0;i<N;i++){const q=e-N+i;re[i]=q>=0&&q<n?pcm[q]*win[i]:0}fft();
    for(let k=0;k<N/2;k++){const m=Math.hypot(re[k],im[k])/N;sm[k]=0.25*sm[k]+0.75*m;const db=20*Math.log10(sm[k]+1e-12);a[k]=Math.max(0,Math.min(255,255/70*(db+100)))}}};
  actx={sampleRate:48000,state:'running',resume(){}};analyser=fake;freq=new Uint8Array(N/2);threadListen=()=>{};
  window.__t0=performance.now()/1000;mic=true;shape=window.__who;document.body.dataset.shape=shape;paused=false;window.__blind=true;arcReset(true);
  you.charges=1;you.echo=40;PV.lx=0;
  window.__film=document.createElement('canvas');
},{wav});
await p.evaluate(({F})=>{window.__fixedDt=0.016},{F});
const enc=out!=='none'?spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',fps,'-c:v','mjpeg','-i','-','-c:v','libx264','-crf','17','-preset','veryfast','-pix_fmt','yuv420p',out]):null;
const want=(stills||'').split(',').filter(Boolean).map(Number);let fired=false;const log=[];const t00=Date.now();
const total=Math.round(+to*F);
for(let i=0;i<total;i++){
  const t=(i+1)/F,show=t>=+from,st=want.findIndex(s=>Math.abs(s-t)<0.5/F);
  const r=await p.evaluate(({F,i,draw,fire,t,stacks})=>{
    if(!window.__hooked&&CARD.gl){window.__hooked=1;const g=CARD.gl,da=g.drawArrays.bind(g),di=g.drawArraysInstanced.bind(g);g.drawArrays=(...a)=>{if(window.__draw)da(...a)};g.drawArraysInstanced=(...a)=>{if(window.__draw)di(...a)}}
    window.__draw=draw;window.__blind=false;
    if(fire){you.charges=stacks;focusFire(stacks>1)}
    const a=Math.round(i*1000/F),b=Math.round((i+1)*1000/F);
    // the ears and the timers move on; exactly one drawn frame
    const RAF=window.__raf||(window.__raf={});
    window.__pass(b-a);
    let d=null;if(draw){const k=window.__film,x2=k.getContext('2d');if(k.width!==innerWidth){k.width=innerWidth;k.height=innerHeight}x2.globalCompositeOperation='source-over';x2.drawImage(c,0,0,k.width,k.height);x2.globalCompositeOperation='source-over';x2.drawImage(ec,0,0,k.width,k.height);d=k.toDataURL('image/jpeg',0.94)}
    return {d,m:[MO.rise,MO.slam,MO.hush,MO.adlib,punch,vox,Ii,BB.strain,BB.grip.v,BB.burst.v,MOM.loudS,band[2]].map(v=>+v.toFixed(2)),n:BB.sparks.length+cyn.shards.length,gt:BB.t+WB.t,err:cardStands(shape)?'':CARD.why||'flat',all:[MO.rise,MO.slam,MO.hush,MO.back,MO.sus,MO.adlib,MO.thread,punch,vox,Ii,band[0],band[1],band[2],band[3]].map(v=>+v.toFixed(3))};
  },{F,i,draw:(enc&&show)||st>=0,fire:!fired&&t>=FIRE,stacks:STACKS,t});
  if(t>=FIRE)fired=true;
  full.push([+t.toFixed(3),...r.all]);if(i%Math.round(F*0.6)===0)log.push(t.toFixed(2)+' '+r.m.join(' ')+' n'+r.n+' gt'+r.gt.toFixed(2)+r.err);
  if(r.d){const buf=Buffer.from(r.d.split(',')[1],'base64');if(st>=0)fs.writeFileSync((process.env.TAG||'s')+'_'+want[st]+'.jpg',buf);if(enc&&show&&!enc.stdin.write(buf))await new Promise(o=>enc.stdin.once('drain',o))}
}
fs.writeFileSync('log_'+from+'.txt','t rise slam hush adlib punch vox Ii ball giggle away loudS top\n'+log.join('\n'));
fs.writeFileSync('full_'+(process.env.TAG||from)+'.json',JSON.stringify(full));if(enc){enc.stdin.end();await new Promise(o=>enc.on('close',o))}
console.log('errors',p.errs.slice(0,3),'seconds',((Date.now()-t00)/1000).toFixed(0));
await b.close();srv.close();process.exit(0);
