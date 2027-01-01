import numpy as np, wave, json
from scipy.ndimage import gaussian_filter1d as G
w=wave.open('seg.wav'); sr=w.getframerate(); st=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768; st=st.reshape(-1,2); y=st.mean(1); sd=(st[:,0]-st[:,1])/2
F=120; N=2048; H=sr//F; n=len(y)//H
f=np.fft.rfftfreq(N,1/sr)
def spec(y):
    yp=np.concatenate([np.zeros(N),y,np.zeros(N)]); return np.array([np.abs(np.fft.rfft(yp[N+i*H-N//2:N+i*H+N//2]*np.hanning(N))) for i in range(n)])
S=spec(y); D=spec(sd); L=np.log1p(S*8)
def bd(a,b,Q=S): return np.sqrt((Q[:,(f>=a)&(f<b)]**2).sum(1))
def flux(a,b):
    X=L[:,(f>=a)&(f<b)]; d=np.zeros_like(X); d[2:]=X[2:]-X[:-2]; return np.maximum(d,0).mean(1)
k=flux(30,130); sn=flux(1500,6000); hh=flux(6000,14000); md=flux(300,2500)
on=k/k.std()+0.6*sn/sn.std()+0.4*md/md.std(); on=on-G(on,60)
best=[]
for bpm in np.arange(70,180,0.25):
    P=60/bpm*F; ac=0
    for m in (1,2,4,8):
        q=int(round(P*m)); ac+=np.mean(on[:-q]*on[q:])
    best.append((round(ac,3),bpm))
best.sort(reverse=True); print('tempo',best[:14])
np.savez('hear.npz',k=k,sn=sn,hh=hh,md=md,on=on,sub=bd(30,110),low=bd(110,300),mid=bd(300,1200),hi=bd(1200,4500),air=bd(5000,14000),smid=bd(300,4500,D),cmid=bd(250,4000))
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
t=np.arange(n)/F; fig,ax=plt.subplots(8,1,figsize=(22,18),sharex=True)
z=np.load('hear.npz')
for a,q in zip(ax,['k','sn','hh','md','sub','mid','hi','air']): a.plot(t,z[q],lw=.7); a.set_ylabel(q); a.grid(alpha=.3); a.set_xticks(range(0,61,2))
plt.tight_layout(); plt.savefig('hear.png',dpi=55)
