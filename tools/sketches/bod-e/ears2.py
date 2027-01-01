import numpy as np, json
from scipy.ndimage import median_filter as MF, gaussian_filter1d as G, minimum_filter1d, maximum_filter1d
from scipy.signal import find_peaks, butter, sosfilt
import wave
w=wave.open('seg.wav'); sr=w.getframerate(); st=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768; st=st.reshape(-1,2); m=st.mean(1); sd=(st[:,0]-st[:,1])/2
F=120; H=sr//F; n=len(m)//H
def spec(y,N):
    f=np.fft.rfftfreq(N,1/sr); yp=np.concatenate([np.zeros(N),y,np.zeros(N)]); W=np.hanning(N); return f,np.array([np.abs(np.fft.rfft(yp[N+i*H-N//2:N+i*H+N//2]*W)) for i in range(n)])
f,S=spec(m,4096); _,D=spec(sd,4096)
def env(x,a,r):
    o=np.zeros(n); v=0
    for i in range(n): v+=(x[i]-v)*(1-np.exp(-1/F/(a if x[i]>v else r))); o[i]=v
    return o
def near(x,sec=5,floor=.12):   # measured against what she heard in the last few seconds, never the whole song
    o=np.zeros(n); hi=lo=x[0]; g=np.percentile(x,95)*floor
    for i in range(n):
        hi=max(x[i],hi-(hi-x[i])*(1/F/sec)); lo=min(x[i],lo+(x[i]-lo)*(1/F/sec)); o[i]=(x[i]-lo)/max(hi-lo,g)
    return np.clip(o,0,1)
def bd(a,b,Q=S): return np.sqrt((Q[:,(f>=a)&(f<b)]**2).sum(1))
# the bass line: loudness of the low end without the kicks, and its note
sos=butter(4,[28,140],'band',fs=sr,output='sos'); lowy=sosfilt(sos,m); be=np.array([np.sqrt((lowy[max(0,i*H-960):i*H+1]**2).mean()+1e-12) for i in range(n)])
b2=np.minimum(be,1.5*MF(be,241)); bassn=near(env(b2,.035,.09),3,.2); fl=(f>28)&(f<130); bn=f[fl][np.argmax(S[:,fl],1)]
harm=MF(S,(1,1)); 
h=np.array([MF(S[:,j],21) for j in range(0,int(6000/f[1]))]).T   # what holds (voice, synths), taps removed
fh=f[:h.shape[1]]
cand=np.arange(0,37)/12; f0=130.8*2**cand
sc=np.zeros((n,len(f0)))
for k,a in enumerate((1,.8,.6,.45,.3)): 
    for j,q in enumerate(f0): 
        b=int(round(q*(k+1)/f[1])); sc[:,j]+=a*np.log1p(20*h[:,max(b-1,0):b+2].max(1))
p=MF(np.argmax(sc-G(sc,3,axis=1),1),25)
tone=near(env(G(p.astype(float),3),.03,.03),6,.3)
L=np.log1p(S*8); notes=[]
fx=(f>220)&(f<2600); dL=np.zeros_like(L[:,fx]); dL[3:]=L[3:,fx]-L[:-3,fx]; nf=np.maximum(dL,0).mean(1); nf=nf-MF(nf,61); pk,_=find_peaks(nf,height=np.percentile(nf,93),distance=14)
notes=[(round(i/F,3),round(float(min(1,nf[i]/np.percentile(nf,99.5))),2),int(p[min(n-1,i+6)])) for i in pk]
# how full the sound is, and how much of it is echo: what is spread wide and still there after its sound has gone
v=bd(250,4000); vs=env(v,.01,.05); side=bd(300,8000,D); mid=bd(300,8000)
full=near(env((20*np.log10(S[:,(f>150)&(f<9000)]+1e-6)>20*np.log10(np.percentile(S[:,(f>150)&(f<9000)],70))).mean(1),.06,.15),8,.3)
wide=side/(mid+1e-3*mid.max()); tail=near(env(wide,.04,.2),7,.25)
json_=json.load(open('ev.json'))
mm=MF(bd(250,4000),15); hat=near(env(bd(5000,14000),.004,.05),4)
voice=near(env(mm,.03,.16),5)
json_.update(bass=[round(float(x),3) for x in bassn],tone=[round(float(x),3) for x in tone],notes=notes,full=[round(float(x),3) for x in full],tail=[round(float(x),3) for x in tail],hat=[round(float(x),3) for x in hat],vox=[round(float(x),3) for x in voice],loud=[round(float(x),3) for x in np.clip(env(np.array([np.sqrt((m[max(0,i*H-2400):i*H+1]**2).mean()) for i in range(n)]),.03,.25)/.3,0,1)])
json.dump(json_,open('ev.json','w'))
print(len(notes),'notes'); 
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
t=np.arange(n)/F; fig,ax=plt.subplots(8,1,figsize=(22,16),sharex=True)
for a,(k,x) in zip(ax,dict(bass=bassn,vox=voice,tone=tone,nf=nf,full=full,tail=tail,hat=hat,wide=wide).items()): a.plot(t,x,lw=.8); a.set_ylabel(k); a.set_xticks(range(0,61,2)); a.grid(alpha=.3)
ax[3].plot([q[0] for q in notes],[q[1]*.3 for q in notes],'r.',ms=4)
plt.tight_layout(); plt.savefig('hear2.png',dpi=55)
q=[x for x in json_['ticks'] if 22<x[0]<30]; print('tick gaps 22-30',np.round(np.diff([x[0] for x in q]),3)[:40])
z=be[24*F:30*F]; z=z-z.mean(); Z=np.abs(np.fft.rfft(z*np.hanning(len(z)))); ff=np.fft.rfftfreq(len(z),1/F); print('bass wobble Hz',ff[np.argsort(-Z)[:6]])
