import numpy as np, json, scipy.io.wavfile as wf, scipy.signal as sg, scipy.ndimage as nd
z=np.load('vio.npz'); E=json.load(open('ev.json')); n=E['n']; F=E['F']; t=np.arange(n)/F
v=np.interp(t,z['T'],z['v']); b=z['best'][np.clip((t*60).round().astype(int),0,len(z['best'])-1)]
# a clear held note opens it, and it stays open while the note can still be heard
g=np.clip((v-.28)/.5,0,1); on=False; o=np.zeros(n); q=0
for i in range(n):
    if v[i]>.56: on=True
    if v[i]<.3: on=False
    to=g[i] if on else 0; to=max(to,.45) if on else 0
    q+=(to-q)*(1-np.exp(-1/F/(.09 if to>q else .42))); o[i]=q
notes=[];last=-9;cur=None
for i in range(n):
    if o[i]>.3 and v[i]>.5:
        if b[i]!=cur and (b[i]==b[min(n-1,i+10)]): notes.append([round(i/F,3),int(b[i])]); cur=b[i]
        last=i
    elif i-last>.6*F: cur=None
E['vio']=[round(float(x),3) for x in o]; E['vnote']=notes; print('held line',notes); 
on=o>.15; d=np.diff(np.r_[0,on.astype(int),0]); print([(round(a/F,2),round(c/F,2),round(float(o[a:c].max()),2)) for a,c in zip(np.where(d==1)[0],np.where(d==-1)[0])])
# the quiet hits: each band against its own last few seconds, so a soft one in the back still counts
r,x=wf.read('full.wav'); m=x.astype(float).mean(1)/32768; f,tt,Z=sg.stft(m,r,nperseg=2048,noverlap=2048-r//120); L=np.log1p(30*np.abs(Z)); soft=[]
old=np.array([k[0] for k in E['kicks']]+list(E['claps'])+[k[0] for k in E['notes'] if k[1]>.3])
for k,(lo,hi) in enumerate(((180,500),(500,1300),(1300,3500),(3500,10000))):
    i=(f>lo)&(f<hi); d=np.zeros(L.shape[1]); d[3:]=np.maximum(L[i][:,3:]-L[i][:,:-3],0).mean(0); base=nd.median_filter(d,481); top=nd.maximum_filter1d(nd.gaussian_filter1d(d,1),481); y=(d-base)/(top-base+1e-4*1+.02*d.max())
    pk,_=sg.find_peaks(nd.gaussian_filter1d(y,1),height=.2,distance=13,prominence=.12)
    for p in pk:
        if tt[p]<59.2 and (len(old)==0 or np.abs(old-tt[p]).min()>.05): soft.append([round(float(tt[p]),3),round(float(min(1,y[p])),2),k])
soft.sort(); E['soft']=soft; print(len(soft),'quiet hits, per band',[sum(s[2]==k for s in soft) for k in range(4)],'had',len(E['notes']),'notes',len(E['ticks']),'ticks')
json.dump(E,open('ev.json','w'))
