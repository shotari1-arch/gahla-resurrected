#!/usr/bin/env python3
"""Materiały motywu „Smoła i ciernie” dla systemu: python3 docs/ui/karty/ozdoby-motyw.py"""
import re,shutil
from pedzle import *
CEL=os.path.normpath(os.path.join(KAT,'../../../../gahla-resurrected/assets/motywy'))
SMOLA=((20,14,10),(30,22,16),(42,31,22),(56,42,30),(74,57,40));PLAMY,CIEMNY=(12,7,5),(6,4,3)
wyjscie=lambda n:os.path.relpath(os.path.join(CEL,n),KAT)
# powtarzalny kafel pod treść: szum z FFT sam domyka się na brzegach
H=W=640;a=szum(H,W,1.7,301);b=szum(H,W,1.1,302);c=szum(H,W,.5,303);t=barwa(.46+.085*a+.035*b+.022*c+.06*swiatlo(b),*SMOLA)
t=mieszaj(t,PLAMY,np.clip(szum(H,W,2.0,304)-.7,0,1)*.32);t=mieszaj(t,PLAMY,np.exp(-(np.abs(szum(H,W,1.7,305))/.03)**2)*.16);zapisz(wyjscie('smola.webp'),t,84)
# strzęp pergaminu na wpisy czatu
papier(wyjscie('smola-strzep.webp'),900,560,SMOLA,311,46,PLAMY,CIEMNY,64,rwany=True)
# pociągnięcia pędzla: krew już jest, kość powstaje z tej samej krawędzi
for z,do in(('ciernie-jasne.webp','ciernie.webp'),('pasek-krew.webp','pedzel-krew.webp')):shutil.copyfile(os.path.join(KAT,z),os.path.join(CEL,do))
p=np.asarray(Image.open(os.path.join(KAT,'pasek-krew.webp')).convert('RGBA'),float);h,w=p.shape[:2];o=np.zeros((h,w,4));o[...,:3]=barwa(.62+.13*szum(h,w,1.2,321,py=6),(120,98,66),(186,162,120),(226,206,164));o[...,3]=p[...,3];zapisz(wyjscie('pedzel-kosc.webp'),o,74)
# ikony lokacji pancerza i czaszka
ik=json.loads(re.search(r'IKONY=(\{.*?\});',open(os.path.join(KAT,'../ikony.js'),encoding='utf8').read(),re.S)[1])
for n in('helm','tors','reka','nogi','czaszka'):open(os.path.join(CEL,f'ikona-{n}.svg'),'w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">'+ik[n].replace('currentColor','#000')+'</svg>')
