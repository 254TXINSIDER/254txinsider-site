# House look for library pictures (Jake, Dec. 6, 2026): clean navy ink on pure white. Keeps the original line work
# crisp (signs stay readable), snaps light tones to paper white, eases the sky, cover-crops to 16:9.
# Usage: python3 art-library/clean_ink.py all   (re-converts everything in index.json from art-library/_originals/)
#        python3 art-library/clean_ink.py '[["art-library/_originals/<city>/<f>.jpg","art-library/<city>/<f>.jpg"]]'
import sys,json
from PIL import Image, ImageFilter
import numpy as np
INK=np.array([0x16,0x24,0x3d],float); PAPER=np.array([255,255,255],float)
def clean(src,out,W=1200,H=675):
    im=Image.open(src).convert("L")
    # cover-crop to 16:9
    r=max(W/im.width,H/im.height); im=im.resize((round(im.width*r),round(im.height*r)),Image.LANCZOS)
    l=(im.width-W)//2; t=(im.height-H)//2; im=im.crop((l,t,l+W,t+H))
    a=np.asarray(im,float)/255
    # recover original: library jpgs are navy-tinted; normalize to 0..1
    lo,hi=np.percentile(a,1),np.percentile(a,99.5); a=np.clip((a-lo)/(hi-lo),0,1)
    y=np.linspace(0,1,H)[:,None]
    lift=0.34*np.clip(1-y/0.4,0,1)**1.3   # sky fades toward paper
    a=np.clip(a+lift,0,1)
    # tone curve: light tones -> paper, keep lines and darks crisp
    out_a=np.where(a>0.80,1.0,np.where(a>0.62,0.86+(a-0.62)/0.18*0.14,(a/0.62)**1.1*0.86))
    rgb=(INK[None,None,:]*(1-out_a[...,None])+PAPER[None,None,:]*out_a[...,None]).astype(np.uint8)
    Image.fromarray(rgb).filter(ImageFilter.UnsharpMask(1.2,60,2)).save(out,quality=88)
import os
D=os.path.dirname(os.path.abspath(__file__))
L=[[i["file"].replace("art-library/","art-library/_originals/"),i["file"]] for i in json.load(open(os.path.join(D,"index.json")))["items"]] if sys.argv[1]=="all" else json.loads(sys.argv[1])
R=os.path.dirname(D)
for s,o in L: clean(os.path.join(R,s),os.path.join(R,o))
print("converted",len(L))
