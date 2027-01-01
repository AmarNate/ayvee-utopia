import json,cv2,numpy as np
o=json.load(open('rig.json')); B=[(1,2),(2,3),(1,6),(1,7),(5,14),(5,15)]
rows=[]
for t0,dt in((0.5,.15),(1.9,.15),(3.6,.2),(5,.15),(6.1,.13),(12,.22),(20,.22),(25,.22),(28,.22),(57,.2)):
    r=[]
    for k in range(9):
        im=np.zeros((230,200,3),np.uint8); p=o[int((t0+k*dt)*120)]; q=[(int(100+a[0]*5/(5-a[2])*68),int(112-a[1]*5/(5-a[2])*68)) for a in p]
        for i,(a,b) in enumerate(B): cv2.line(im,q[a],q[b],(150,100,70) if i%2==0 else (70,100,150),1,cv2.LINE_AA)
        for a in range(20,29): cv2.line(im,q[a],q[a+1],(120,255,160),4,cv2.LINE_AA)
        for z,n,c in((30,10,(255,160,90)),(40,10,(120,180,255)),(50,7,(255,160,90)),(57,7,(120,180,255))):
            for a in range(z,z+n-1): cv2.line(im,q[a],q[a+1],c,2,cv2.LINE_AA)
        cv2.circle(im,q[3],8,(220,220,220),1,cv2.LINE_AA); cv2.putText(im,'%.2f'%(t0+k*dt),(4,12),0,.35,(130,)*3,1); r.append(im)
    rows.append(np.hstack(r))
cv2.imwrite('b.jpg',np.vstack(rows))
