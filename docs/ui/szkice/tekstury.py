#!/usr/bin/env python3
"""Tekstury czterech szkiców, liczone od zera z szumu: python3 docs/ui/szkice/tekstury.py"""
import os,math,random,numpy as np
from PIL import Image,ImageDraw,ImageFilter
KAT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'obrazy')
def szum(h,w,wyk,ziarno,px=1.0,py=1.0):
    r=np.random.default_rng(ziarno);f=np.fft.rfft2(r.normal(size=(h,w)));y=np.fft.fftfreq(h)[:,None]*py*h/min(h,w);x=np.fft.rfftfreq(w)[None,:]*px*w/min(h,w);d=np.hypot(x,y);d[0,0]=1;f/=d**wyk;f[0,0]=0;s=np.fft.irfft2(f,s=(h,w));return (s-s.mean())/s.std()
def rozmyj(a,s):
    h,w=a.shape;y=np.fft.fftfreq(h)[:,None];x=np.fft.rfftfreq(w)[None,:];return np.fft.irfft2(np.fft.rfft2(a)*np.exp(-2*(np.pi*s)**2*(x*x+y*y)),s=(h,w))
def swiatlo(h):return (np.roll(h,1,1)-np.roll(h,-1,1)+np.roll(h,1,0)-np.roll(h,-1,0))/2
def barwa(l,*st):
    l=np.clip(l,0,1);x=np.linspace(0,1,len(st));return np.stack([np.interp(l,x,[s[c] for s in st]) for c in range(3)],-1)
def zapisz(n,a,q=70):
    im=Image.fromarray(np.clip(a,0,255).astype(np.uint8));p=os.path.join(KAT,n);im.save(p,quality=q,method=6);print(n,im.size,os.path.getsize(p)//1024,'KB')
mieszaj=lambda a,b,m:a*(1-m[...,None])+np.array(b)*m[...,None]
# 1. czarny pergamin: barwiona skóra, włoski, przetarcia przy liniach
N=640;l=.36+.05*swiatlo(szum(N,N,1.25,1)*5)+.08*szum(N,N,1.9,2)+.03*szum(N,N,.6,3)
zapisz('pergamin.webp',barwa(l,(6,6,9),(15,15,20),(27,26,33),(44,42,50)),72)
# 2. ochra: wielowarstwowa laserunkowa plama z zaciekami i pryskanym tuszem
H,W=1100,1600;a=szum(H,W,1.9,11);b=szum(H,W,1.35,12,py=.45);c=szum(H,W,.7,13)
t=barwa(.43+.13*a+.05*b+.03*c,(66,38,18),(120,78,38),(158,113,62),(184,143,90),(204,170,120))
brzeg=np.abs(szum(H,W,1.8,14));t=mieszaj(t,(92,46,18),np.exp(-(brzeg/.05)**2)*.16)
Y,X=np.mgrid[0:H,0:W];d=np.maximum(np.abs(X/W-.5),np.abs(Y/H-.5))*2+.10*a;t=mieszaj(t,(38,18,8),np.clip((d-.80)/.30,0,1)**1.3*.9)
t=mieszaj(t,(120,24,12),np.clip(szum(H,W,2.0,15)-1.15,0,1)*.5)
im=Image.new('L',(W,H));dr=ImageDraw.Draw(im);r=random.Random(5)
for cx,cy,n,s in((1450,110,150,120),(120,980,140,130),(1380,960,90,150),(700,40,50,160)):
    for _ in range(n):
        q=abs(r.gauss(0,1));k=r.uniform(0,6.283);x=cx+math.cos(k)*q*s;y=cy+math.sin(k)*q*s*.7;R=max(.6,r.expovariate(.42)*(1.2-min(1,q/3)));dr.ellipse((x-R,y-R*r.uniform(.7,1.2),x+R,y+R),fill=r.randint(150,255))
t=mieszaj(t,(18,9,4),rozmyj(np.asarray(im,np.float32),.6)/255*.85)
zapisz('ochra.webp',t+c[...,None]*3,64)
# plamy tuszu jako maski
def plama(n,ziarno,kropel=60,S=420,wyciag=1.0):
    y,x=np.mgrid[0:S,0:S]/S-.5;k=np.arctan2(y,x);R=np.hypot(x*wyciag,y);g=np.random.default_rng(ziarno);pr=.31+sum(g.normal()*.030/j**.55*np.cos(j*k+g.uniform(0,6.28)) for j in range(2,26))
    m=np.clip((pr-R+.010*szum(S,S,1.1,ziarno+1))*90,0,1);im=Image.fromarray((m*255).astype(np.uint8));dr=ImageDraw.Draw(im);r=random.Random(ziarno)
    for _ in range(kropel):
        q=r.uniform(.30,.49);a=r.uniform(0,6.283);R=max(.7,r.expovariate(.33)*(1.5-q*2.2));cx,cy=(.5+math.cos(a)*q/wyciag)*S,(.5+math.sin(a)*q)*S;dr.ellipse((cx-R,cy-R,cx+R,cy+R),fill=255)
        if r.random()<.22:dr.line((cx,cy,(.5+math.cos(a)*.28/wyciag)*S,(.5+math.sin(a)*.28)*S),fill=255,width=r.randint(1,3))
    m=rozmyj(np.asarray(im,np.float32),.7);dziury=np.clip((szum(S,S,.9,ziarno+2)-2.1)*3,0,1)*np.clip((R-.18)*8,0,1);m=m*(1-dziury);o=np.zeros((S,S,4));o[...,3]=m;zapisz(n,o,80)
for i in range(4):plama(f'plama{i+1}.webp',40+i*7)
# suche pociągnięcie pędzla
def kreska(n,ziarno,w=900,h=120,gr=.34):
    y,x=np.mgrid[0:h,0:w];y=y/h-.5;x=x/w;s=szum(h,w,1.0,ziarno,px=26,py=.8);brz=gr*(1-.25*x)+.03*np.interp(x,np.linspace(0,1,24),np.random.default_rng(ziarno).normal(size=24))
    m=np.clip((brz-np.abs(y+.03*np.sin(x*5)))*28,0,1)*np.clip(x*40,0,1);m*=np.clip((1.02-x+.05*s)*14,0,1)*np.clip(1.9+s*1.1-2.3*x**2,0,1);o=np.zeros((h,w,4));o[...,3]=m*255;zapisz(n,o,80)
kreska('kreska1.webp',71);kreska('kreska2.webp',72,gr=.40)
# czerwony krąg pędzlem
S=360;y,x=np.mgrid[0:S,0:S]/S-.5;k=np.arctan2(y,x)/6.2832+.5;R=np.hypot(x,y*1.12);s=szum(S,S,1.0,81);w=.030*(1.1-k)+.008;m=np.clip((w-np.abs(R-.40-.035*k+.012*np.sin(k*12)))*160,0,1)*np.clip(1.6+s-1.5*k,0,1);o=np.zeros((S,S,4));o[...,3]=m*255;zapisz('krag.webp',o,80)
# 3. żar: dym, poświata od dołu, iskry
H,W=1000,1600;Y,X=np.mgrid[0:H,0:W];y=Y/H;x=X/W-.5;dym=szum(H,W,1.75,21,px=1.0,py=.8);dr2=szum(H,W,1.3,22)
t=barwa(.24+.07*dym+.02*dr2,(5,5,5),(13,12,11),(26,23,20),(48,41,34));gl=np.exp(-((1.10-y)/.30)**2-(x/.42)**2)*np.clip(.75+.28*dym,0,2);t=t+gl[...,None]*np.array([120,44,10])
im=Image.new('L',(W,H));d=ImageDraw.Draw(im);r=random.Random(9)
for _ in range(170):
    q=r.random()**1.8;cx=W*(.5+r.gauss(0,.20)*(1+q));cy=H*(1-q*.95);L=r.uniform(1,7);d.line((cx,cy,cx+r.gauss(0,2),cy-L),fill=int(255*(1-q*.75)*r.uniform(.4,1)),width=r.choice((1,1,2)))
s=np.asarray(im,np.float32)/255;t=t+(rozmyj(s,.5)*1.2)[...,None]*np.array([255,150,60])+(rozmyj(s,5)*3.0)[...,None]*np.array([190,66,14]);zapisz('zar.webp',t,72)
# 4. sztandar: splot, fałdy, przetarcia
N=600;y,x=np.mgrid[0:N,0:N];w=.5+.5*np.sin(x*2*np.pi/4)*np.sign(np.sin(y*2*np.pi/8+.01))*.6+.28*np.sin(y*2*np.pi/4);nit=szum(N,N,.55,31,py=9)*.05+szum(N,N,.55,32,px=9)*.05
l=.40+.09*(w-.5)+nit+.10*szum(N,N,1.8,33);zapisz('sukno.webp',barwa(l,(26,4,6),(66,10,13),(104,18,19),(138,34,28)),70)
# pieczęcie z laku
def lak(n,ziarno,S=300):
    y,x=np.mgrid[0:S,0:S]/S-.5;k=np.arctan2(y,x);R=np.hypot(x,y);g=np.random.default_rng(ziarno);br=.440+sum(g.normal()*.011/j**.4*np.cos(j*k+g.uniform(0,6.28)) for j in range(2,9))
    we=.315;h=np.clip((br-R)*14,0,1)**.5*.62;h=h-np.clip((we-R)*26,0,1)*.30;h=h+.018*szum(S,S,1.6,ziarno+1)+np.exp(-((R-we+.030)/.006)**2)*.06
    h=rozmyj(h,1.6);L=-swiatlo(h)*9;sp=np.clip(L-.36,0,1)*1.7;c=barwa(.46+L*.62+.03*szum(S,S,1.8,ziarno+2),(24,3,4),(82,9,10),(140,20,17),(186,46,34))+sp[...,None]*np.array([200,150,130])
    o=np.zeros((S,S,4));o[...,:3]=c;o[...,3]=np.clip((br-R)*150,0,1)*255;zapisz(n,o,82)
for i in range(3):lak(f'lak{i+1}.webp',50+i*5)
# pasek postrzępionego papieru pod pieczęcią
S=(520,150);p=szum(*S,1.7,61);y,x=np.mgrid[0:S[0],0:S[1]];brz=6+3*szum(*S,1.4,62)[:,:1];m=np.clip((np.minimum(x,S[1]-1-x)-brz)*.8,0,1)*np.clip(S[0]-14-10*np.abs(szum(S[1],S[0],1.1,63)[:,:1].T)-y,0,1)
o=np.zeros((*S,4));o[...,:3]=barwa(.60+.10*p+.05*swiatlo(szum(*S,1.1,64)*2)-.25*np.clip(y/S[0]-.72,0,1),(74,48,24),(140,104,62),(192,158,108),(216,190,146));o[...,3]=m*255;zapisz('pasek.webp',o,76)
