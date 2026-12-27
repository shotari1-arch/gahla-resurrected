#!/usr/bin/env python3
"""Papirus pod godłem i krew, która go wypełnia: python3 docs/ui/karty/papirus.py"""
from pedzle import *
CEL=os.path.relpath(os.path.normpath(os.path.join(KAT,'../../../../gahla-resurrected/assets/motywy')),KAT)
W,H=400,444
papier(os.path.join(CEL,'papirus.webp'),W,H,((150,122,82),(178,150,106),(202,176,130),(219,196,152),(232,213,174)),611,58,(116,82,46),(70,42,20),66,rwany=True)
# krew ma dwa razy wysokość papirusu: na górze nierówny brzeg wsiąkania, niżej jednolita plama
h=2*H;Y,X=np.mgrid[0:h,0:W];duzy=szum(h,W,1.9,621);drobny=szum(h,W,1.15,622);wlokno=szum(h,W,.8,623,px=.25)
brzeg=np.interp(np.arange(W),np.linspace(0,W-1,9),(66,40,58,30,52,72,38,56,44))[None,:]
g=Y-brzeg-9*drobny-7*duzy-4*wlokno                       # odległość od brzegu w głąb plamy
t=barwa(.52+.13*duzy+.07*drobny+.02*wlokno,(126,16,13),(164,26,20),(188,36,27),(206,54,39))
t=mieszaj(t,(104,10,8),np.exp(-(np.clip(g,0,None)/5.5)**2)*.85)      # ciemna, zaschnięta obwódka
a=np.clip(g/2.2,0,1)*(.90+.05*np.clip(drobny,-1,1));a=np.maximum(a,.42*np.clip((g+17-6*drobny)/17,0,1)*(g>-17))
r=np.random.default_rng(624)
for _ in range(16):                                      # odpryski nad brzegiem
    x,y,p=r.uniform(20,W-20),r.uniform(4,40),r.uniform(1.2,4.2);a=np.maximum(a,np.clip(p-np.hypot(X-x,(Y-y)*.8)+.8*drobny*.5,0,1)*.85)
zapisz(os.path.join(CEL,'krew-papirus.webp'),np.dstack([t,np.clip(a,0,1)*255]),30)
