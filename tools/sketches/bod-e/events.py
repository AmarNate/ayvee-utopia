import numpy as np, json
from scipy.ndimage import median_filter as MF, gaussian_filter1d as G
from scipy.signal import find_peaks
z=np.load('hear.npz'); F=120; n=len(z['sub'])
def env(x,a,r):   # only what has been heard so far
    o=np.zeros(n); v=0
    for i in range(n): v+= (x[i]-v)*(1-np.exp(-1/F/(a if x[i]>v else r))); o[i]=v
    return o
def nz(x,p=97): return np.clip(x/np.percentile(x,p),0,1.4)
pk,_=find_peaks(z['sub'],height=380,distance=12); kicks=[(round(i/F-0.03,3),1.0) for i in pk]
air=z['air']; pa,_=find_peaks(air,height=78,distance=30); claps=[round(i/F-0.02,3) for i in pa]
sn=z['sn']-MF(z['sn'],31); ps,pr=find_peaks(sn,height=.32,distance=9); ticks=[(round(i/F,3),round(float(min(1,sn[i]/1.1)),2)) for i in ps]
mid=MF(z['cmid'],25)          # what holds, without the taps
voice=nz(env(mid,.05,.22)); wide=nz(env(MF(z['smid'],25),.08,.3)); airh=nz(env(MF(air,31),.08,.3))
json.dump(dict(F=F,n=n,kicks=kicks,claps=claps,ticks=ticks,voice=[round(float(v),3) for v in voice],wide=[round(float(v),3) for v in wide],air=[round(float(v),3) for v in airh]),open('ev.json','w'))
print('kicks',[k[0] for k in kicks]); print('claps',claps); print(len(ticks))
bar=60/77*4; print('bars',[round(.1+bar*i,2) for i in range(20)])
for s in range(0,60,2): print(s,'v%.2f w%.2f a%.2f'%(voice[s*F],wide[s*F],airh[s*F]),end=' | ')
