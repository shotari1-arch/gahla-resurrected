#!/usr/bin/env python3
"""Papier, ramki i ornamenty trzech kart, liczone od zera: python3 docs/ui/karty/ozdoby.py"""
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
papier('papier-kronika.webp',1300,1700,((92,68,40),(142,112,72),(186,154,106),(206,178,130),(220,196,150)),11,84,(92,56,24),(44,25,12),rwany=True)
papier('papier-druk.webp',1300,1700,((78,72,62),(120,112,97),(160,150,131),(182,172,152),(200,190,170)),31,90,(74,60,44),(26,22,18))
papier('papier-bohater.webp',1300,1700,((120,88,54),(164,128,84),(203,170,122),(219,190,145),(230,206,166)),51,70,(130,80,40),(78,42,20),rwany=True)
# ── 2. tło pod kartą ──
N=600;zapisz('skora.webp',barwa(.36+.07*swiatlo(szum(N,N,1.15,71)*6)+.09*szum(N,N,1.9,72),(10,6,4),(28,17,12),(50,31,21),(80,52,35)),68)
zapisz('kamien.webp',barwa(.34+.08*swiatlo(szum(N,N,1.4,75)*6)+.09*szum(N,N,1.7,76)+.02*szum(N,N,.4,77),(8,8,8),(24,23,22),(44,42,40),(72,69,65)),68)
# ── 3. Kronika: narożnik ze ślimacznicą, pasek nagłówka, linia ──
im,d=plotno(230,230);d2=lambda v:v*Z
for zam in(0,1):
    ob,dd=plotno(230,230)
    dd.line((d2(16),d2(16),d2(230),d2(16)),fill=255,width=d2(3));dd.line((d2(26),d2(24),d2(230),d2(24)),fill=255,width=d2(1))
    wic(dd,d2(66),d2(50),[d2(20),d2(15),d2(11),d2(7)],d2(2.4),-1);dd.polygon([(d2(50),d2(34)),(d2(66),d2(50)),(d2(50),d2(66)),(d2(34),d2(50))],fill=255);dd.polygon([(d2(50),d2(43)),(d2(57),d2(50)),(d2(50),d2(57)),(d2(43),d2(50))],fill=0)
    a=np.asarray(ob);a=a.T if zam else a;im=Image.fromarray(np.maximum(np.asarray(im),a))
maska('rog-kronika.webp',zuzyj(gotowe(im),101,.12),(38,22,12))
def pasek(n,ziarno,W=900,H=60,kol=(34,20,12)):
    y,x=np.mgrid[0:H,0:W];b=np.minimum(y,H-1-y)-5-2.4*szum(H,W,1.0,ziarno,px=.5);k=np.minimum(x,W-1-x)-10-5*szum(H,W,1.1,ziarno+1);m=np.clip(np.minimum(b,k)*.6,0,1)*np.clip(1.5-np.clip(szum(H,W,.85,ziarno+2,px=3)-1.45,0,1)*1.7,0,1)
    o=np.zeros((H,W,4));o[...,:3]=barwa(.5+.12*szum(H,W,1.4,ziarno+3,px=4),tuple(c*.6 for c in kol),kol,tuple(min(255,c*1.7) for c in kol));o[...,3]=np.clip(m,0,1)*255;zapisz(n,o,80)
pasek('pasek1.webp',111);pasek('pasek2.webp',121);pasek('pasek-krew.webp',131,kol=(104,18,12));pasek('pasek-druk.webp',141,kol=(20,17,15))
# ── 4. Druk: drzeworytnicza rama 9-dzielna z wicią i czaszkami ──
R=96;T=192;B=R*2+T
im,d=plotno(B,B)
tile,td=plotno(T*3,R)
wic(td,-T/8*Z,R*Z/2,[T/8*Z]*13,2.5*Z)
tg=gotowe(tile)[:,T:2*T];y=np.arange(R)
krem=np.zeros((B,B))
ram=np.zeros((R,T));ram[8:12]=1;ram[15:17]=1;ram[R-12:R-8]=1;ram[R-17:R-15]=1
okno=np.zeros((R,T));okno[20:R-20]=1;gora=np.maximum(tg*okno,ram)
krem[:R,R:R+T]=gora;krem[-R:,R:R+T]=gora[::-1];krem[R:R+T,:R]=gora.T;krem[R:R+T,-R:]=gora.T[:,::-1]
from importlib import util
def ikona(nazwa,S):return np.asarray(Image.open(os.path.join(KAT,'_'+nazwa+'.png')).convert('L').resize((S,S),Image.LANCZOS),float)/255
c=np.zeros((R,R))
for a,b_ in((8,4),(15,2)):c[a:a+b_,a:R-a]=1;c[R-a-b_:R-a,a:R-a]=1;c[a:R-a,a:a+b_]=1;c[a:R-a,R-a-b_:R-a]=1
c[20:76,20:76]=np.maximum(c[20:76,20:76],ikona('czaszka',56))
for y0 in(0,B-R):
    for x0 in(0,B-R):krem[y0:y0+R,x0:x0+R]=c
czarne=np.zeros((B,B));czarne[:R]=1;czarne[-R:]=1;czarne[:,:R]=1;czarne[:,-R:]=1
kr=zuzyj(krem,201,.20,.47);o=np.zeros((B,B,4));pap=barwa(.5+.13*szum(B,B,1.2,205),(112,103,88),(156,146,126),(184,174,152));tus=barwa(.4+.14*szum(B,B,1.1,206),(9,7,6),(22,18,15),(38,32,27))
o[...,:3]=tus*(1-kr[...,None])+pap*kr[...,None];o[...,3]=czarne*255;zapisz('rama-druk.webp',o,80)
# ── 5. przerywnik dla druku i Bohatera ──
for n,kol,z in(('przerywnik-druk.webp',(20,16,13),301),('przerywnik-bohater.webp',(104,24,16),311)):
    im,d=plotno(640,46)
    for s in(1,-1):
        ob,dd=plotno(320,46);c_=23*Z
        wic(dd,16*Z,c_,[15*Z,10*Z,6.5*Z],2.1*Z,1);dd.polygon([(78*Z,c_-1.8*Z),(318*Z,c_),(78*Z,c_+1.8*Z)],fill=255);dd.polygon([(0,c_-13*Z),(11*Z,c_),(0,c_+13*Z)],fill=255)
        a=np.asarray(ob);b=np.asarray(im).copy()
        if s==1:b[:,320*Z:]=a
        else:b[:,:320*Z]=a[:,::-1]
        im=Image.fromarray(b)
    maska(n,zuzyj(gotowe(im),z,.09),kol)
