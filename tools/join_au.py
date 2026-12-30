"""Makes the ௌ letters of the rows க ட ப ழ ங: the opening comes from the new ஆ letter (cut_medial.py), the vowel from an
older clip with a clear "a" sliding to "u". Folders: argv 1 = new letters, argv 2 = older clips. One-time work of 30 Dec 2026."""
import sys,subprocess,numpy as np;sys.path.insert(0,__file__.rsplit('/',1)[0])
from hard_tamil import *
MS=SR//1000
def rise(x,lo=500,hi=3500):  # ms where the vowel becomes bright
    e=loud(x,lo,hi,MS,8*MS);return int(np.argmax(e>.45*e.max()))
A=sys.argv[2]+'/um_%s_au.mp3'
for r,src in dict(k='k',tt='tt',p='p',zh='rr',ng='n').items():
    if 1:
        on=load(f'{sys.argv[1]}/um_{r}_aa.mp3');v=load(A%src)
        a=(rise(on)+ (14 if r in('k','tt','p') else 35))*MS
        b=(rise(v)+(14 if r in('k','tt','p') else 35))*MS
        o=14*MS;h=on[:a].copy();t=v[b-o:].copy()
        g=np.sqrt(np.mean(h[-20*MS:]**2))/np.sqrt(np.mean(t[:30*MS]**2));h/=max(g,.3)
        k=np.linspace(0,1,o);y=np.concatenate([h[:-o],h[-o:]*(1-k)+t[:o]*k,t[o:]])
        y*=min(.95/abs(y).max(),10**(-14.8/20)/np.sqrt(np.mean(y**2)))
        subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-b:a","64k",f"{sys.argv[1]}/um_{r}_au.mp3"],input=y.astype(np.float32).tobytes(),check=True);print(r,round(len(y)/SR,2),a//MS,b//MS,round(float(g),2))
