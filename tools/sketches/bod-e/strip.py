import cv2,numpy as np,sys
c=cv2.VideoCapture(sys.argv[1]); W=c.get(3); rows=[]
for a in sys.argv[2:]:
    t0,dt,n=a.split(','); o=[]
    for i in range(int(n)):
        c.set(1,int((float(t0)+i*float(dt))*60)); ok,f=c.read(); k=f.shape[1]/960; o.append(cv2.resize(f[:,int(180*k):int(780*k)],(320,288)))
    rows.append(np.hstack(o))
cv2.imwrite('b.jpg',np.vstack(rows))
