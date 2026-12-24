#!/usr/bin/env python3
"""Papier, ciernie i okucia do warsztatu: python3 docs/ui/karty/ozdoby-warsztat.py"""
import random
from pedzle import *
# ── papiery ──
papier('papier-szary.webp',1300,1700,((70,64,55),(112,104,90),(152,142,122),(176,165,143),(196,185,162)),31,70,(74,60,44),(30,25,20),rwany=True)
papier('papier-smola.webp',1300,1700,((20,14,10),(32,23,17),(46,34,24),(60,45,32),(80,61,43)),83,110,(14,8,5),(8,5,4),rwany=True)
papier('papier-krew.webp',1300,1700,((80,60,38),(126,99,66),(168,137,95),(190,161,115),(206,180,134)),97,84,(84,44,22),(36,18,10),rwany=True)
p=os.path.join(KAT,'papier-krew.webp');t=np.asarray(Image.open(p).convert('RGBA'),float);H,W=t.shape[:2];r=random.Random(12);im=Image.new('L',(W,H));d=ImageDraw.Draw(im)
for cx,cy,n,s,kat in((1690,40,150,150,2.4),(10,1240,170,150,-.9),(1700,900,50,90,3.1)):
    d.ellipse((cx-s*.42,cy-s*.36,cx+s*.42,cy+s*.36),fill=235)
    for _ in range(n):
        k=r.gauss(kat,.95);q=abs(r.gauss(.5,.75));x=cx+math.cos(k)*q*s*1.7;y=cy+math.sin(k)*q*s*1.7;R=max(1,r.expovariate(.17)*(1.25-min(1.1,q*.55)));L=R*r.uniform(1,3.2)
        for i in range(12):f=i/11;kolo(d,x+math.cos(k)*L*f*2,y+math.sin(k)*L*f*2,R*(1-.8*f))
kr=np.clip((rozmyj(np.asarray(im,float)/255,5)+.24*szum(H,W,1.25,121)*(rozmyj(np.asarray(im,float)/255,14)>.08)-.40)*7,0,1);bz=np.clip(kr*(1-rozmyj(kr,5))*3.2,0,1)
t[...,:3]*=1-kr[...,None]*(1-np.array([.47,.09,.07]))*(.80+.10*np.clip(szum(H,W,1.4,122),-1,1))[...,None];t[...,:3]*=1-bz[...,None]*.32;zapisz('papier-krew.webp',t,66)
# ── rama z cierni, 9-dzielna: pędy biegną po zaokrąglonym prostokącie i na każdym boku domykają okres ──
R,T=92,276;B=2*R+T
def punkt(sg,t,of):
    """Punkt na osi ramy, przesunięty o of na zewnątrz; sg: 0-7, na zmianę bok i narożnik"""
    b,nar=divmod(sg,2);h=B/2
    if nar:k=t*math.pi/2;x=B-R-h+math.sin(k)*(R/2+of);y=-(h-R)-math.cos(k)*(R/2+of)
    else:x=-T/2+T*t;y=-(h-R/2)-of
    k=b*math.pi/2;return h+x*math.cos(k)-y*math.sin(k),h+x*math.sin(k)+y*math.cos(k)
im,d=plotno(B,B);r=random.Random(3)
for A,f,faza,gr,krok in((20,2,0,3.0,23),(23,1,2.2,3.9,27),(13,3,1.0,2.3,21),(24,2,3.6,3.2,25)):
    kr_=[]
    for sg in range(8):
        n=700 if sg%2==0 else 260;ff=f if sg%2==0 else 1
        # w narożniku przesunięcie wraca do tej samej wartości, więc boki i rogi pasują do siebie
        kr_+=[punkt(sg,i/n,A*math.sin(faza+2*math.pi*(ff*i/n if sg%2==0 else 0))+(0 if sg%2==0 else 5*math.sin(math.pi*i/n)**2)) for i in range(n)]
    for szer,kolor in((gr+2.6,0),(gr,255)):
        for x,y in kr_[::2]:kolo(d,x*Z,y*Z,szer*Z) if kolor else d.ellipse(((x-szer)*Z,(y-szer)*Z,(x+szer)*Z,(y+szer)*Z),fill=0)
    # kolce co stałą liczbę kroków na boku, żeby kafelek się powtarzał
    for sg in range(8):
        n=700 if sg%2==0 else 260;m_=round(T/krok) if sg%2==0 else 4;baza=sum(700 if q%2==0 else 260 for q in range(sg))
        for q in range(m_):
            i=baza+int((q+.5)/m_*n);x,y=kr_[i];x2,y2=kr_[(i+6)%len(kr_)];k=math.atan2(y2-y,x2-x);s=1 if q%2 else -1;kk=k+s*1.15;L=gr*2.3+7
            d.polygon([((x-math.cos(k)*gr*1.5)*Z,(y-math.sin(k)*gr*1.5)*Z),((x+math.cos(k)*gr*1.5)*Z,(y+math.sin(k)*gr*1.5)*Z),((x+math.cos(kk)*L)*Z,(y+math.sin(kk)*L)*Z)],fill=255)
m=zuzyj(gotowe(im),211,.08,.45);blask=.5+.16*szum(B,B,1.0,212)
for n,st in(('ciernie-ciemne',((14,8,5),(34,20,12),(66,42,26))),('ciernie-jasne',((96,78,52),(158,134,96),(204,182,138)))):
    o=np.zeros((B,B,4));o[...,:3]=barwa(blask,*st);o[...,3]=m*255;zapisz(n+'.webp',o,82)
# ── okucie narożnika: kute żelazo z nitami ──
def okucie(n,st,ziarno,S=230):
    y,x=np.mgrid[0:S,0:S].astype(float);o_=lambda a,b,q:q-np.hypot(x-a,y-b)
    def pas(x,y):
        sz=24+5*np.cos(np.clip(x-46,0,130)/130*math.pi*2);return np.minimum(sz-np.abs(y-32),np.minimum(x-8,168-x))
    s=np.maximum.reduce([pas(x,y),pas(y,x),o_(170,32,17),o_(170,13,12.0),o_(170,51,12.0),o_(190,32,12.0),o_(32,170,17),o_(13,170,12.0),o_(51,170,12.0),o_(32,190,12.0),o_(62,62,30),np.minimum(x-8,np.minimum(y-8,44-np.abs(x-y)*.0-np.maximum(x,y)+10))])
    s+=1.0*szum(S,S,1.2,ziarno);h=np.clip(s/5,0,1)**.6*3.2+.16*szum(S,S,1.0,ziarno+1)
    ryt=np.exp(-((s-9)/1.1)**2)*(s>4);h-=ryt*.9
    for a,b,q in((38,38,13),(98,32,6.5),(138,32,6.5),(32,98,6.5),(32,138,6.5),(170,32,7.5),(32,170,7.5)):
        dd=np.hypot(x-a,y-b);h=np.maximum(h,np.where(dd<q,3.4+np.sqrt(np.clip(q*q-dd*dd,0,None))*.62,-9));h-=np.exp(-((dd-q-1.5)/1.1)**2)*.8
    h=rozmyj(h,.8);L=-swiatlo(h);c=barwa(.40+L*.34+.05*szum(S,S,1.5,ziarno+2),*st)+np.clip(L-.8,0,1)[...,None]*np.array([120,105,85])
    rd=np.clip(szum(S,S,1.4,ziarno+3)-.9,0,1);c=mieszaj(c,(84,40,18),rd*.45);m=np.clip(s*.9,0,1);ci=np.roll(rozmyj(m,5),(5,4),(0,1));a=np.maximum(m,ci*.62)
    o=np.zeros((S,S,4));o[...,:3]=c*m[...,None];o[...,3]=a*255;zapisz(n,o,86)
okucie('okucie.webp',((8,8,9),(34,33,33),(74,71,68),(138,132,124),(196,188,174)),221)
