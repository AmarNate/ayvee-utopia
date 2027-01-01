# the held line high up behind everything: which note, how clear, when it changes
import numpy as np, scipy.io.wavfile as wf, scipy.signal as sg, scipy.ndimage as nd, json
r,x=wf.read('full.wav'); x=x.astype(float)/32768; M=x.mean(1)
N=8192; hop=r//60; f,t,Z=sg.stft(M,r,nperseg=N,noverlap=N-hop,nfft=16384); A=np.abs(Z); w=np.log2(A/(nd.median_filter(A,(41,1))+1e-7)+1e-3); w=np.clip(w-1.2,0,4)
hold=nd.minimum_filter1d(nd.maximum_filter1d(w,3,axis=0),13,axis=1); hold=nd.maximum_filter1d(hold,13,axis=1) # only what stays put for a fifth of a second
nm=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']; ks=np.arange(69,82); sc=[]
for k in ks:
    q=440*2**((k-69)/12); s=0; c=0
    for h in range(2,15):
        b=q*h
        if 1800<b<7200: i=np.abs(f-b)<max(4,b*.004); s=s+hold[i].max(0); c+=1
    sc.append(s/c)
sc=np.array(sc); best=sc.argmax(0); v=sc.max(0); v2=nd.gaussian_filter1d(v,3)
T=np.arange(len(t))/60
last=None
print('threshold view'); cur=None; st=0
for i in range(len(T)):
    k=best[i] if v2[i]>.55 else None
    if k!=cur:
        if cur is not None and T[i]-st>.18: print(f'{st:6.2f}-{T[i]:6.2f}  {nm[(ks[cur])%12]}  {v2[int(st*60):i].mean():.2f}')
        cur=k; st=T[i]
np.savez('vio.npz',T=T,v=v2,best=best)
