"""Wspólne narzędzia do rysowania papieru i ornamentów"""
import os,math,json,sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter
KAT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'obrazy')
def szum(h,w,wyk,ziarno,px=1.0,py=1.0):
    r=np.random.default_rng(ziarno);f=np.fft.rfft2(r.normal(size=(h,w)));y=np.fft.fftfreq(h)[:,None]*py*h/min(h,w);x=np.fft.rfftfreq(w)[None,:]*px*w/min(h,w);d=np.hypot(x,y);d[0,0]=1;f/=d**wyk;f[0,0]=0;s=np.fft.irfft2(f,s=(h,w));return (s-s.mean())/s.std()
def rozmyj(a,s):
    h,w=a.shape;y=np.fft.fftfreq(h)[:,None];x=np.fft.rfftfreq(w)[None,:];return np.fft.irfft2(np.fft.rfft2(a)*np.exp(-2*(np.pi*s)**2*(x*x+y*y)),s=(h,w))
swiatlo=lambda h:(np.roll(h,1,1)-np.roll(h,-1,1)+np.roll(h,1,0)-np.roll(h,-1,0))/2
def barwa(l,*st):
    l=np.clip(l,0,1);x=np.linspace(0,1,len(st));return np.stack([np.interp(l,x,[s[c] for s in st]) for c in range(3)],-1)
def zapisz(n,a,q=74):
    im=Image.fromarray(np.clip(a,0,255).astype(np.uint8));p=os.path.join(KAT,n);im.save(p,quality=q,method=6);print(n,im.size,os.path.getsize(p)//1024,'KB')
mieszaj=lambda a,b,m:a*(1-m[...,None])+np.array(b)*m[...,None]
def maska(n,m,kolor,q=84):
    o=np.zeros((*m.shape,4));o[...,:3]=kolor;o[...,3]=np.clip(m,0,1)*255;zapisz(n,o,q)
# ── wić: łodyga z półokręgów, a z końca każdego wyrasta ślimacznica zwinięta do środka ──
def kolo(d,x,y,r):d.ellipse((x-r,y-r,x+r,y+r),fill=255)
def listek(d,x,y,k,L,w,s):
    n=max(12,int(L))
    for i in range(n+1):
        t=i/n;kolo(d,x,y,w*math.sin(math.pi*t**.62)*(1-.25*t)+.5);k+=s*1.7/n;x+=math.cos(k)*L/n;y+=math.sin(k)*L/n
def wic(d,x,y,promienie,w,gora=1):
    """Łodyga biegnie w prawo od (x,y); promienie to kolejne półokręgi, na zmianę nad i pod osią."""
    s=gora
    for r in promienie:
        c=x+r;g=w*(r/promienie[0])**.6
        for i in range(400):
            f=math.pi*(1-i/399);kolo(d,c+r*math.cos(f),y-s*r*math.sin(f),g)
        for i in range(900):
            t=i/899;f=-t*2*math.pi*1.18;q=r*(1-t)**1.12*.80+r*.20;q=r+(q-r)*min(1,t*9)**.8 if t<.111 else q
            kolo(d,c+q*math.cos(f),y-s*q*math.sin(f),g*(1-.62*t))
        f=-2*math.pi*1.18;kolo(d,c+r*.17*math.cos(f),y-s*r*.17*math.sin(f),g*1.35)
        b=-s;listek(d,c+r*.99,y,b*-.35+(0 if s>0 else 0),r*.62,g*1.5,-b*1.2)
        listek(d,c-r*.60,y-s*r*.80,-s*1.9,r*.46,g*1.25,s*1.1);listek(d,c+r*.52,y-s*r*.84,-s*.35,r*.48,g*1.25,s*1.1)
        x+=2*r;s=-s
Z=4
def plotno(w,h):
    im=Image.new('L',(w*Z,h*Z));return im,ImageDraw.Draw(im)
gotowe=lambda im:np.asarray(im.resize((im.width//Z,im.height//Z),Image.LANCZOS),float)/255
def zuzyj(m,ziarno,sila=.16,prog=.5):
    """Nierówny druk: krawędzie i środek farby zjada szum"""
    h,w=m.shape;return np.clip((rozmyj(m,.7)+sila*.55*szum(h,w,.75,ziarno)-np.clip(szum(h,w,1.0,ziarno+1)-1.7,0,1)*.6-prog)*4+.5,0,1)
# ── 1. papier ──
def papier(n,W,H,st,ziarno,brzeg,plamy,ciemny,q=66,rwany=False):
    a=szum(H,W,1.8,ziarno);b=szum(H,W,1.1,ziarno+1);c=szum(H,W,.5,ziarno+2);t=barwa(.56+.10*a+.035*b+.022*c+.03*swiatlo(b)*2,*st)
    t=mieszaj(t,plamy,np.clip(szum(H,W,2.1,ziarno+3)-.75,0,1)*.30);r=np.abs(szum(H,W,1.7,ziarno+4));t=mieszaj(t,plamy,np.exp(-(r/.035)**2)*.13)
    Y,X=np.mgrid[0:H,0:W];d=np.minimum(np.minimum(X,W-1-X),np.minimum(Y,H-1-Y))/brzeg;t=mieszaj(t,ciemny,np.clip(1-d+.30*a+.10*b,0,1)**1.6*.88)
    # poszarpany brzeg: papier naprawdę się kończy, a krawędź jest przypalona
    if rwany:
        g=np.minimum(np.minimum(X,W-1-X),np.minimum(Y,H-1-Y))-9-5*szum(H,W,1.25,ziarno+5);t=mieszaj(t,tuple(c*.45 for c in ciemny),np.clip(1-g/9,0,1)*.9);t=np.dstack([t,np.clip(g*.9,0,1)*255])
    zapisz(n,t,q)
