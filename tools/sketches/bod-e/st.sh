#!/bin/bash
# st.sh name t1,t2,...
timeout 280 node film.mjs 1200 674 60 0 0 none $2 2>&1 | grep -v "GL Driver"; python3 - "$1" "$2" <<'P'
import cv2,numpy as np,sys
t=[k for k in sys.argv[2].split(',')]; im=[]
for k in t:
    k=str(float(k)).rstrip('0').rstrip('.') ; a=cv2.resize(cv2.imread(f's_{k}.jpg'),(800,449)); cv2.putText(a,k,(10,24),0,.6,(160,160,160),1); im.append(a)
while len(im)%2: im.append(im[-1]*0)
cv2.imwrite(sys.argv[1]+'.jpg',np.vstack([np.hstack(im[i:i+2]) for i in range(0,len(im),2)]))
P
