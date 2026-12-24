"""Joins test pictures into one sheet.  python sheet.py out.jpg columns width a.jpg b.jpg ..."""
import sys,cv2,numpy as np
o,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);I=[cv2.imread(f) for f in sys.argv[4:]];I=[cv2.resize(i,(w,round(i.shape[0]*w/i.shape[1])),interpolation=cv2.INTER_AREA) for i in I if i is not None]
h=max(i.shape[0] for i in I);I=[cv2.copyMakeBorder(i,0,h-i.shape[0],0,0,cv2.BORDER_CONSTANT) for i in I]
while len(I)%c:I.append(np.zeros((h,w,3),np.uint8))
cv2.imwrite(o,np.vstack([np.hstack(I[k:k+c]) for k in range(0,len(I),c)]))
