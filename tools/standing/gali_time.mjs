import {stage} from './shot.mjs';
const {p,end}=await stage(320,180);
const src=async(fps)=>p.evaluate((fps)=>{
  // the same ten seconds, at this many frames a second. the hits come at the same moments
  let s=7;Math.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};
  const keep={floor:GB.floor,rest:GB.rest};GB.node.forEach((m,i)=>Object.assign(m,{x:GB.rest[i].x,y:GB.rest[i].y,z:GB.rest[i].z,r:GB.rest[i].r,vx:0,vy:0,vz:0,vr:0}));
  Object.assign(GB,{drops:[],fish:[],bubs:[],rings:[],later:[],t:0,giggle:0,tight:0,ball:0,splat:0,jump:-1,away:0,swell:0,squash:{v:1,s:0},open:0,hears:false,quiet:0,hip:1,spitCool:0,was:{slam:0,adlib:0,punch:0,vox:0}});
  dt=1/fps;let top=[],belly=0,back=null,landed=null,most=0,ball=null;MO.slam=0;MO.rise=0;MO.hush=0;punch=0;vox=0;
  const n=Math.round(12*fps);
  for(let i=1;i<=n;i++){const t=i/fps,was=(i-1)/fps;
    punch*=Math.exp(-7*dt);MO.slam=Math.max(0,MO.slam-dt/1.1);
    for(const h of [0.5,1.1,1.7])if(was<h&&t>=h)punch=0.9;
    MO.rise=t>2.4&&t<3.6?Math.min(1,(t-2.4)/0.6):0;
    if(was<3.6&&t>=3.6)MO.slam=1;
    MO.hush=t>9?1:0;MOM.loudS=t>9?0.1:0.6;
    gbStep(dt);
    if(t<2.3)belly=Math.max(belly,Math.abs(GB.node[1].y+0.56));
    if(landed===null&&GB.splat>0)landed=t;most=Math.max(most,GB.drops.length);
    if(landed&&back===null&&t>landed+0.5&&!GB.drops.length)back=t;
    if(ball===null&&GB.ball>0.9)ball=t;
    if(Math.abs(t-3.5)<dt/2)top.push(+GB.node[4].y.toFixed(3));
  }
  return{fps,belly:+belly.toFixed(3),pulled_up_at_3_5:top[0],lands:+landed.toFixed(3),drops:most,all_home:back&&+back.toFixed(2),one_drop_by:ball&&+ball.toFixed(2)};
},fps);
await p.evaluate(()=>{window.MOM={loudS:0.6};window.arcTop=0.62;window.listening=true});
for(const f of [30,60,120,144])console.log(JSON.stringify(await src(f)));
await end();
