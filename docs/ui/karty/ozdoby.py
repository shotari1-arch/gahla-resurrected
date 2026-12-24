#!/usr/bin/env python3
"""Papier, ramki i ornamenty trzech kart, liczone od zera: python3 docs/ui/karty/ozdoby.py"""
from pedzle import *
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
