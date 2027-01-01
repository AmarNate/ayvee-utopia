import cv2,numpy as np,json,sys
ev=json.load(open('ev.json')); big=sorted([k[0] for k in ev['kicks']]+ev['claps']); nt=[n[0] for n in ev['notes'] if n[1]>.3]+[x[0] for x in ev['ticks'] if x[1]>.4]
def mot(p):
    c=cv2.VideoCapture(p); st=round(c.get(5)/30); d=[];b=[];q=None;i=0
    while 1:
        ok,f=c.read()
        if not ok: break
        i+=1
        if (i-1)%st: continue
        g=cv2.resize(f,(240,135),interpolation=cv2.INTER_AREA).astype(float); b.append(g.mean())
        if q is not None: d.append(np.abs(g-q).mean())
        q=g
    return np.array(d),np.array(b)
rng=np.random.default_rng(1)
def score(d,hs,a,b):
    f=lambda ts:np.median([d[int(h*30):int(h*30)+5].max()/(d[max(0,int(h*30)-4):int(h*30)].mean()+1e-3) for h in ts]) if len(ts)>3 else np.nan
    return f([h for h in hs if a<h<b])/np.median([f(rng.uniform(a,b,25)) for _ in range(40)])
import scipy.ndimage as nd
z=np.load('hear.npz'); on=z['k']/z['k'].std()+z['sn']/z['sn'].std()+z['md']/z['md'].std(); on=np.maximum(on-nd.median_filter(on,61),0)[:60*120//4*4].reshape(-1,4).max(1); on=on/on.std(); lo=nd.gaussian_filter1d(np.minimum(np.array(ev['bass'])*.5+np.array(ev['vox'])*.5,1)[:len(on)*4].reshape(-1,4).mean(1),1)
def cor(x,y,lag): return max(np.corrcoef(x[l:],y[:len(x)-l])[0,1] for l in range(lag))
P=((0.2,9.3),(9.3,19),(19,33.3),(36.2,54),(56.5,59))
for p in sys.argv[1:]:
    d,b=mot(p); up=np.maximum(np.diff(b,prepend=b[0]),0); up=up/(nd.uniform_filter1d(up,90)+1e-3); m=d/(nd.uniform_filter1d(d,90)+1e-3)
    print(p); print('  kicks+claps',['%.2f'%score(d,big,*q) for q in P[::3]]); cut=lambda x,q:x[int(q[0]*30):int(q[1]*30)]
    print('  every small hit: light',['%.2f'%cor(cut(up,q),cut(on,q),4) for q in P],' voice+bass: light',['%.2f'%cor(cut(b,q),cut(lo,q),5) for q in P])
