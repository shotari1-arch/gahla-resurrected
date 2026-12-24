#!/usr/bin/env python3
"""Tekstury pięciu kierunków stylu. Wszystko liczone od zera z szumu: python3 docs/ui/kierunki/tekstury.py"""
import os,numpy as np
from PIL import Image,ImageDraw,ImageFilter
KAT=os.path.join(os.path.dirname(__file__),'../../../gahla-resurrected/assets/motywy');os.makedirs(KAT,exist_ok=True)
def szum(n,wyk,ziarno,rozciag=1.0):
    """Szum 1/f^wyk, który łączy się na krawędziach. rozciag>1 wydłuża wzór w pionie."""
    r=np.random.default_rng(ziarno);f=np.fft.fft2(r.normal(size=(n,n)));y=np.fft.fftfreq(n)[:,None]*rozciag;x=np.fft.fftfreq(n)[None,:];d=np.hypot(x,y);d[0,0]=1;f/=d**wyk;f[0,0]=0;s=np.fft.ifft2(f).real;return (s-s.mean())/s.std()
def rozmyj(a,s):
    n=a.shape[0];y=np.fft.fftfreq(n)[:,None];x=np.fft.fftfreq(n)[None,:];return np.fft.ifft2(np.fft.fft2(a)*np.exp(-2*(np.pi*s)**2*(x*x+y*y))).real
def swiatlo(h,sila=1.0,kat=(-1,-1)):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))/2;gy=(np.roll(h,-1,0)-np.roll(h,1,0))/2;l=(gx*kat[0]+gy*kat[1])*sila;return -l
def komorki(n,ile,ziarno):
    r=np.random.default_rng(ziarno);k=int(ile**.5);g=(np.stack(np.meshgrid(np.arange(k),np.arange(k)),-1).reshape(-1,2)+r.uniform(.05,.95,(k*k,2)))*n/k
    Y,X=np.mgrid[0:n,0:n].astype(np.float32);d1=np.full((n,n),1e9,np.float32);d2=d1.copy()
    for px,py in g:
        dx=np.abs(X-px);dx=np.minimum(dx,n-dx);dy=np.abs(Y-py);dy=np.minimum(dy,n-dy);d=np.hypot(dx,dy);m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));d1=np.where(m,d,d1)
    return d1,d2
def zapisz(nazwa,rgb,q=62):
    im=Image.fromarray(np.clip(rgb,0,255).astype(np.uint8));p=os.path.join(KAT,nazwa);im.save(p,quality=q,method=6);print(nazwa,im.size,os.path.getsize(p)//1024,'KB')
def barwa(l,*stopnie):
    l=np.clip(l,0,1);x=np.linspace(0,1,len(stopnie));return np.stack([np.interp(l,x,[s[c] for s in stopnie]) for c in range(3)],-1)
N=512
# Łupek: warstwy, wżery, rysy po dłucie
h=szum(N,1.55,3)*5+szum(N,.9,4)*.9;w=np.abs(szum(N,1.7,5));rysy=np.exp(-(w/.035)**2)*3.2*np.clip(szum(N,1.8,6)+.2,0,1);h=h-rozmyj(rysy,1.0)
zapisz('lupek.webp',barwa(.42+swiatlo(h,.17)+.07*szum(N,1.8,7),(17,20,23),(40,45,49),(64,70,74),(104,110,112)))
# Skóra: ziarno z komórek, przetarcia
d1,d2=komorki(N,3600,8);ziarno=np.clip((d2-d1)/5,0,1);h=rozmyj(ziarno,.8)*2.6+szum(N,1.7,9)*2
zapisz('skora.webp',barwa(.36+swiatlo(h,.23)+.1*szum(N,1.7,10),(18,10,6),(46,28,18),(74,47,30),(120,82,54)))
# Kość: podłużne włókna, pory, przebarwienia
h=szum(N,1.2,11,.16)*1.2+szum(N,.7,12)*.35;por=np.clip(szum(N,.55,13,.35)-2.35,0,1)*2.2
zapisz('kosc.webp',barwa(.66+swiatlo(h,.12)+.09*szum(N,1.9,14)-rozmyj(por,.7)*.5,(58,42,27),(128,106,76),(186,167,132),(222,208,176)))
# Miedź młotkowana i grynszpan
d1,d2=komorki(N,190,15);r=N/190**.5;h=-np.clip(1-(d1/(r*.72))**2,0,1)*7+szum(N,1.1,16)*.35
miedz=barwa(.44+swiatlo(rozmyj(h,1.4),.36)+.05*szum(N,1.7,17),(26,11,6),(92,43,22),(158,82,44),(236,162,104));zapisz('miedz.webp',miedz)
pl=szum(N,1.6,18)+.35*szum(N,.8,19);m=np.clip((pl+.45)*.9,0,1)[...,None];h2=szum(N,1.3,20)*2.2+pl*1.5
patyna=barwa(.4+swiatlo(h2,.13)+.08*szum(N,1.2,21),(9,22,21),(17,43,40),(33,72,65),(78,132,116));ciemna=barwa(.3+swiatlo(h2,.1),(12,12,11),(30,24,19),(60,42,30),(90,60,40));zapisz('grynszpan.webp',patyna*m+ciemna*(1-m))
# Szkło: smugi i pęcherzyki w szarości, kolor daje CSS przez mnożenie
h=szum(N,2.0,22,.35)*9+szum(N,1.5,23)*1.4;pech=np.zeros((N,N));r=np.random.default_rng(24)
Y,X=np.mgrid[0:N,0:N]
for _ in range(90):
    cx,cy,rr=r.uniform(0,N),r.uniform(0,N),r.uniform(1.2,4.2);dx=np.minimum(abs(X-cx),N-abs(X-cx));dy=np.minimum(abs(Y-cy),N-abs(Y-cy))/1.7;pech+=np.exp(-((np.hypot(dx,dy)-rr)/.8)**2)*.7
l=.62+swiatlo(h,.16)+.11*szum(N,2.1,25)+pech*.16;zapisz('szklo.webp',np.repeat((np.clip(l,0,1)*255)[...,None],3,2),58)
# Czerniony papier: krótkie włókna i drobne ziarno
wl=np.zeros((N,N));r=np.random.default_rng(26);im=Image.new('L',(N,N));d=ImageDraw.Draw(im)
for _ in range(900):
    x,y=r.uniform(0,N,2);a=r.uniform(0,np.pi);L=r.uniform(6,26);k=r.uniform(-.5,.5);d.line([(x,y),(x+np.cos(a)*L/2,y+np.sin(a)*L/2),(x+np.cos(a+k)*L,y+np.sin(a+k)*L)],fill=int(r.uniform(60,210)))
wl=np.asarray(im.filter(ImageFilter.GaussianBlur(.6)))/255.
zapisz('papier.webp',barwa(.34+swiatlo(szum(N,.8,27),.13)+.02*szum(N,.9,28)+wl*.16,(7,8,11),(16,17,23),(30,32,41),(54,56,70)))
# Lotka: stosina i ponad trzy tysiące promieni, każdy osobną kreską, z rozdarciami, opalizacją i żarem na czubku
S=3;W,H=300,1080;im=Image.new('RGBA',(W*S,H*S),(0,0,0,0));d=ImageDraw.Draw(im);r=np.random.default_rng(31)
def os_(t):return np.array([W*(.46+.11*np.sin(t*1.9+.35)),H*(.115+.87*t)])
def bok_(t,s_):return 0 if t>.86 else W*(.34 if s_>0 else .235)*np.sin(np.clip(t/.86,0,1)**.6*np.pi)**.7
roz={1:[(.19,.013),(.36,.02),(.50,.012),(.66,.02)],-1:[(.28,.016),(.44,.012),(.59,.018),(.73,.016)]};M=1700
for s_ in(1,-1):
    for i in range(M):
        t=.86*(i/M)**1.12;p=os_(t);q=os_(t+.004);kier=(q-p)/np.linalg.norm(q-p);bok=np.array([-kier[1],kier[0]])*-s_
        g=np.clip(t/.13,0,1);kat=np.radians(4+46*g*g*(3-2*g));L=(bok_(t,s_)+7*(1-g))/max(np.sin(kat*.88),.17);L=min(max(L,34*(1-g)),44+560*t)*r.uniform(.985,1.012)
        prz=sum(np.exp(-((t-c)/w)**2)*(1 if t<c else -.7) for c,w in roz[s_]);L*=1-.10*abs(prz);jas=r.uniform(.74,1.32);zar=np.exp(-t/.10)*r.uniform(.25,1)*(1 if r.uniform()<.6 else .3)
        if L<2:continue
        n=10;pts=[p];a=kat-prz*.10
        for k in range(n):
            th=a*(1.12-.42*(k/n));pts.append(pts[-1]+(bok*np.sin(th)-kier*np.cos(th))*L/n)
        j=.5+.5*np.sin(t*19+s_*1.1);k2=.5+.5*np.sin(t*9.5+2);baza=np.array([19,22,28])*(1-k2)+np.array([24,20,34])*k2;pol=np.array([58,98,112])*(1-k2)+np.array([88,74,130])*k2
        for k in range(n):
            u=k/n;g2=max(0,1-abs(u-(.36+.2*j))/.34)**2*.6+.08*r.uniform();c=(baza*(1-.3*u)*(1-g2)+pol*g2)*jas;e=np.clip((u-.45)/.55,0,1)**1.4*zar;c=np.clip(c*(1-e)+np.array([240,98,34])*e,0,255)
            d.line([tuple(pts[k]*S),tuple(pts[k+1]*S)],fill=tuple(int(x)for x in c)+(255 if u<.85 else 215,),width=int(S*(1.6 if u<.6 else 1.1)))
for i in range(130): # puch u nasady
    t=r.uniform(.80,.895);p=os_(t);z=r.choice([-1,1]);L=r.uniform(10,40)*(1-(t-.8)*5);a=r.uniform(.2,1.1);zg=r.uniform(-14,22);d.line([tuple((p+np.array([z*np.cos(a)*L*u,-np.sin(a)*L*u+zg*u*u]))*S)for u in np.linspace(0,1,9)],fill=(66,70,82,130),width=2)
for i in range(1200):
    t=i/1200;p=os_(t)*S;w=S*(.6+3.3*t**1.1);c=np.array([64,66,72])*(1-t)+np.array([190,182,166])*t;d.ellipse([p[0]-w,p[1]-w,p[0]+w,p[1]+w],fill=tuple(int(x)for x in c*.6)+(255,));d.ellipse([p[0]-w*.9,p[1]-w,p[0]+w*.15,p[1]+w*.5],fill=tuple(int(x)for x in c)+(255,))
im=im.resize((W,H),Image.LANCZOS);x0,_,x1,_=im.getbbox();im=im.crop((x0,0,x1,H));p=os.path.join(KAT,'pioro.webp');im.save(p,quality=82,method=6,alpha_quality=85);print('pioro.webp',im.size,os.path.getsize(p)//1024,'KB')
