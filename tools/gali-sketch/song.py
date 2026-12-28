import numpy as np, wave
sr=48000; T=42.6; n=int(sr*T); t=np.arange(n)/sr; out=np.zeros(n); rng=np.random.default_rng(3); b=.6
def add(at,s,g=1.):
    i=int(at*sr); m=min(len(s),n-i)
    if m>0: out[i:i+m]+=s[:m]*g
def env(d,a,dec): x=np.arange(int(d*sr))/sr; return x,np.minimum(1,x/a)*np.exp(-x/dec)
def lp(x,c):
    f=np.fft.rfft(x); q=np.fft.rfftfreq(len(x),1/sr); return np.fft.irfft(f/(1+(q/c)**4),len(x))
def kick(): x,e=env(.42,.009,.13); return np.sin(2*np.pi*(48*x+9*(1-np.exp(-x*32))))*e
def bass(f,d=.5): x,e=env(d,.014,.24); return (np.sin(2*np.pi*f*x)+.35*np.sin(4*np.pi*f*x))*e
def hat(): x,e=env(.09,.001,.025); w=rng.standard_normal(len(x)); return (w-lp(w,6500))*e
def clap(): x,e=env(.25,.002,.07); w=rng.standard_normal(len(x)); return (lp(w,3400)-lp(w,700))*e
def pad(fs,d):
    x=np.arange(int(d*sr))/sr; e=np.minimum(1,x/.5)*np.minimum(1,(d-x)/.4); s=0
    for f in fs:
        for k in range(1,3): s=s+np.sin(2*np.pi*f*k*x*(1+.0015*(k%2))+k)/k**1.4
    return s*e/len(fs)
def pluck(f): x,e=env(.5,.003,.16); return sum(np.sin(2*np.pi*f*k*x)/k**1.6 for k in range(1,5))*e
def yip(f):   # the ad lib: a short laughing voice
    x,e=env(.34,.012,.13); g=f*(1+.32*np.sin(np.minimum(x*9,1.5))); ph=2*np.pi*np.cumsum(g)/sr
    return sum(np.sin(ph*k)*np.exp(-((f*k-1250)/900)**2) for k in range(1,9))*e
def aah(f,d):
    x=np.arange(int(d*sr))/sr; e=np.minimum(1,x/.12)*np.minimum(1,(d-x)/.2); ph=2*np.pi*np.cumsum(f*(1+.012*np.sin(2*np.pi*5.3*x)))/sr
    return sum(np.sin(ph*k)*(np.exp(-((f*k-850)/500)**2)+.5*np.exp(-((f*k-1500)/500)**2)) for k in range(1,12))*e
ch=[[130.8,196,311.1],[103.8,155.6,261.6],[116.5,174.6,293.7],[87.3,130.8,207.7]]; bs=[65.4,51.9,58.3,43.7]
scale=[523,622,784,932,1047]
def bar(at,loud,arp):
    k=int(at/2.4+.01)%4
    add(at,pad(ch[k],2.4),.16*loud)
    for i in range(4):
        add(at+i*b,kick(),.8*loud); add(at+i*b,bass(bs[k]),.5*loud); add(at+i*b+.3,hat(),.22*loud)
        if i%2 and arp: add(at+i*b,clap(),.3*loud)
    if arp:
        for i in range(8): add(at+i*.3,pluck(scale[(i*2+k)%5]),.1*loud); add(at+i*.3+.15,hat(),.12*loud)
X=17.7; B=14.4; L=X-B; R=X+12.0
for q in range(6): bar(q*2.4,.62,False)
for a in (7.5,10.5,13.5): add(a,yip(540),.75); add(a+.22,yip(690),.5)
add(B,pad([130.8,196,311.1],L-.05),.2)
x=np.arange(int((L-.05)*sr))/sr; w=rng.standard_normal(len(x)); add(B,(lp(w,9000)-lp(w,900))*(x/4.75)**1.3*.24)
ph=2*np.pi*np.cumsum(220*2**(x/4.75*2))/sr; add(B,(np.sin(ph)+.4*np.sin(2*ph))*(x/4.75)**1.1*.24)
def boom(at):
    x,e=env(1.6,.002,.45); add(at,np.sin(2*np.pi*(38*x+12*(1-np.exp(-x*14))))*e,1.); w=rng.standard_normal(int(1.4*sr)); x=np.arange(len(w))/sr; add(at,(w-lp(w,2500))*np.exp(-x/.4),.28)
boom(X)
for q in range(3): bar(X+q*2.4,1.,True)
E=X+7.2
add(E,pluck(1047),.2); add(E+.6,pad([261.6,392],4.1),.014); add(E+1.8,pluck(1047),.05); add(E+3,pluck(784),.05); add(E+3.9,pluck(932),.05)
boom(R)
for q in range(5): bar(R+q*2.4,1.,True)
for i,f in enumerate([392,466,523,466]): add(R+4.8+i*2.1,aah(f,2.),.2)
out=np.tanh(out*1.1); out[-int(.6*sr):]*=np.linspace(1,0,int(.6*sr)); out/=np.abs(out).max()/.92
wave_=wave.open('song.wav','wb'); wave_.setnchannels(1); wave_.setsampwidth(2); wave_.setframerate(sr); wave_.writeframes((out*32767).astype('<i2').tobytes())
