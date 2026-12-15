"""Frame-exact cinematic accents and environmental layers, no recorded material."""
from studio import *
from functools import partial

rng=np.random.default_rng(1129)
def punch(dst,at,v=1,p=0,hz=62):
    t=clock(1.7)
    z=hz*.54*t+1.74*(1-np.exp(-28*t))+2.68*(1-np.exp(-6*t))+.23*(1-np.exp(-460*t))
    knock=wave(z)+.28*wave(z*1.982)+.22*wave(z*2.98)
    x=.212*np.tanh(knock*1.6)*env(t,.0029,.39,3.72)
    x+=air(t,47,184)*env(t,.015,.43,4.8)*.071
    x+=air(t,458,4248)*env(t,.0016,.35,29)*.041
    put(dst,at,x,v,p)
def jet_wash(dst,at,d=.61,v=1,direction=1,scale=1):
    """Stereo approach and receding tail. at is closest approach."""
    t=clock(d)
    u=t/d
    x=air(t,54*scale,247*scale)*(womp(u,.49,.139)*.069+womp(u,.64,.21)*.025)
    x+=air(t,260*scale,1424*scale)*womp(u,.465,.149)*.035
    x+=air(t,3900,8561)*womp(u,.448,.11)*.0135
    ph=glide(t,313*scale,54*scale)
    x+=(wave(ph)+.35*wave(2*ph))*womp(u,.5,.18)*.041
    put(dst,at-d*.478,x*env(t,.052,.051),v,np.tanh((u-.478)*5.4)*direction*.83)
def build(dst,end,d=1.68,v=1,root=35):
    t=clock(d)
    u=t/d
    z=glide(t,midi(root),midi(root+24))
    x=.029*air(t,242,2590)*u**2+.018*air(t,1700,8360)*u**4
    x+=.034*(wave(z)+.32*wave(z*1.5)+.28*wave(z*3))*u**1.41*(.83+.17*wave(5*t+9*t*t/d))
    x*=env(t,.04,.026)
    put(dst,end-d,x,v,-.48+.75*u)
    put(dst,end-d+.027,x,v*.57,.55-.61*u)
def flare(dst,at,v=1,root=71,gap=.088,count=4):
    for j,m in enumerate([0,3,7,10,15,19,22,24][:count]):
        play(dst,at+j*gap,'silk',root+m,.142*v,.232,-.32+.091*j,.34)
        play(dst,at+j*gap+.019,'tine',root+m,.118*v,.175,.38-.086*j,.43)
        play(dst,at+j*gap+.264,'night',root+m,.046*v,.33,-.6 if j%2 else .63,.39)
def ping(dst,at,hz=980,v=1,p=0,d=.19,damping=24):
    t=clock(d)
    x=wave(hz*t+.36*sin(t,1.34*hz)*np.exp(-34*t))+.54*sin(t,hz*.726)+.39*sin(t,hz*1.97)+.14*sin(t,hz*3.031)
    x=x*env(t,.00088,.047,damping)*.127+air(t,910,6910)*.033*env(t,.00025,.011,136)
    put(dst,at,x,v,p)
def step(dst,at,v=1,p=0):
    for delay,ratio in [(0,1),(.037,.47)]:
        t=clock(.23)
        x=(.079*air(t,74,274)+.026*air(t,612,1547)+.019*air(t,2204,6000))*env(t,.0011,.045,36*ratio)
        put(dst,at+delay,x,v*ratio,p)
def dragon(dst,at,d=2,v=1,p=0,register=1,higher=False):
    """Animated formants, overlapping granular bands, independently detuned throat layers."""
    t=clock(d);u=t/d
    hz=tab(u,[(0,43),(.116,67),(.253,86),(.463,74),(.575,68),(.695,79),(.823,63),(1,27)])*register
    hz*=1+.036*sin(t,23.9)+.033*sin(t,31.69)+.089*sin(t,2.67)+.057*sin(t,9.48)
    z=np.cumsum(hz)/H
    throat1=wave(z+.18*wave(1.38*z))+.7*wave(1.965*z)+.39*wave(3.12*z)
    throat2=.74*saw(z*1.006)+.71*saw(2.031*z)+.41*saw(1.493*z)
    grit=(.37*air(t,65,285)+.29*air(t,328,1550))*(.72+.29*wave(z*.51)+.23*sin(t,10.41))
    drive=np.tanh(2.7*(throat1*.62+throat2*.76+grit))
    a=norm(filt(drive,[135*register,415*register],'bandpass',2))
    b=norm(filt(drive,[516*register,914*register],'bandpass',3))
    c=norm(filt(drive,[1327*register,1697*register],'bandpass',3))
    breath=air(t,1700,4150)
    x=.071*drive+.054*a+.035*b*(.68+.54*womp(u,.35,.26))+.018*c*womp(u,.56,.33)
    x+=.013*breath*(.71+.34*sin(t,8.67))
    x*=tab(u,[(0,.01),(.068,.76),(.137,.83),(.237,1),(.357,.8),(.47,.68),(.65,.95),(.785,.52),(.924,.23),(1,.0)])
    if higher:
        p1=glide(t,360,131)
        x+=.074*wave(p1+.15*wave(1.69*p1)+.085*wave(t*52.6))*env(t,.121,.248,1.47)
    x=x*env(t,.027,.182)
    put(dst,at,x,v,p)
    put(dst,at+.079,x,v*.31,.46-p*.32)
    put(dst,at+.153,x,v*.25,-.58+p*.47)
def wing(dst,at,v=1,p=0):
    d=.872;t=clock(d)
    x=.075*air(t,56,210)*womp(t,.201,.127)+.046*air(t,274,699)*womp(t,.168,.091)
    x+=.011*air(t,1793,4289)*womp(t,.123,.078)+.014*air(t,167,646)*womp(t,.506,.11)
    x+=.072*wave(glide(t,102,34))*womp(t,.252,.085)
    x*=env(t,.036,.21)
    put(dst,at,x,v,p)
def water(dst,at,d,v=1,start=.09,stop=.41,thick=.5):
    for p in [-.72,.72]:
        t=clock(d)
        crest=.71+.21*sin(t,.903+.02*p)+.09*sin(t,1.91)+.071*sin(t,6.91+p)
        x=(.019*air(t,91,310)+.018*air(t,410,1850)+.012*air(t,2480,6590)+.022*thick*air(t,48,108))*crest
        put(dst,at,x*env(t,start,stop),v,p)
def ember(dst,at,d,v=1):
    t=clock(d)
    for p in [-.47,.53]:
        w=(.83+.12*sin(t,3.35+p)+.114*sin(t,10.23)+.077*sin(t,34.9-p))
        x=.039*air(t,60,377)+.019*air(t,390,1270)+.009*air(t,2600,5850)
        x=x*w*env(t,.073,.38)
        put(dst,at,x,v,p)
    for s in rng.uniform(.03,d-.21,int(d*17)):
        t=clock(.135)
        x=air(t,1250,5900)*env(t,.00021,.05,rng.uniform(64,135))
        put(dst,at+s,x,.054*v*rng.uniform(.4,1),rng.uniform(-.64,.56))
def gust(dst,at,d,v=1,start=.21,stop=.31):
    t=clock(d)
    for p in [-.77,.77]:
        w=.71+.17*sin(t,.65+.087*p)+.121*sin(t,1.523-.11*p)+.091*sin(t,5.71)
        x=.022*air(t,78,286)+.0075*air(t,337,990)+.009*air(t,1707,5709)
        put(dst,at,x*w*env(t,start,stop),v,p)
def shards(dst,at,v=1,d=1.72,count=23):
    for j in range(count):
        s=d*rng.beta(1.38,2.39)
        p=rng.uniform(-.85,.85);m=rng.uniform(938,4017)
        ping(dst,at+s,m,rng.uniform(.09,.28)*v,p,.158,rng.uniform(20,53))
        if j%5==0:ping(dst,at+s+.037,m*.934,v*.082,p,.118,43)
def crumble(dst,at,v=1,d=4.72,rubble=True):
    # Deep, porous body, tumbling chunks, scattered metallophone-like flecks.
    t=clock(d)
    for p in [-.54,.54]:
        a=.053*air(t,41,118)+.031*air(t,130,273)+.019*air(t,298,1152)
        y=air(t,2.2,10.5)
        x=a*(.7+.38*np.tanh(y)+.068*sin(t,14.67))
        put(dst,at,x*env(t,.31,d*.42,.056),v,p)
    if rubble:
        for j in range(int(d*9)):
            s=d*rng.beta(1.86,2)
            k=rng.choice(['thud','snap','steel','ledge','mortar','plank'])
            play(dst,at+s,k,None,v*rng.uniform(.125,.33),.83,rng.uniform(-.78,.78),.12,rng.uniform(.51,1.47))
        shards(dst,at+.18,.84*v,d*.82,int(d*7.32))
    punch(dst,at+.04,v*.68,-.213)
    punch(dst,at+d*.55,v*.69,.16,74)
def hero_bell(dst,at,v=1,hz=246.942):
    t=clock(2.56)
    x=np.zeros_like(t)
    for j,(ratio,vol) in enumerate([(1,.52),(1.003,.38),(2.0,.41),(2.676,.26),(3.109,.16),(4.92,.194),(6.1,.145),(7.62,.075)]):
        x+=vol*sin(t,hz*ratio)*env(t,.004,.37,1.04+j*.427)
    x+=air(t,460,5020)*env(t,.0005,.47,33)*.153
    put(dst,at,x,v*.143,-.066)
    put(dst,at+.136,x,v*.051,.48)
    put(dst,at+.243,x,v*.041,-.47)
def transition(dst,n,vol=.62,shade=1):
    at=offset[n]
    jet_wash(dst,at,.566,vol,-1 if n%2 else 1,shade)
def turbo(dst,at,d,v=1,p=0):
    t=clock(d)
    x=.039*air(t,288,1580)+.019*air(t,1830,5840)+.036*air(t,51,325)
    z=glide(t,410,233)
    x+=.015*wave(z+.021*sin(t,19.81))+.007*wave(z*2.761)
    put(dst,at,x*env(t,.12,.26),v,p)
def rotor(dst,at,d,v=1,climb=True):
    t=clock(d);u=t/d
    speed=(.75+.25*smooth(u/.46)) if climb else 1
    z=22.76*np.cumsum(speed+.049*sin(t,.81)+.018*sin(t,4.74))/H
    pulse=np.clip((wave(z)+1)*.5,0,1)**5+.33*clip((wave(z*.25)+1)*.5)**7
    x=(wave(z*2)+.71*wave(z*3)+.43*wave(z*5))*.065
    x+=air(t,79,385)*.11+air(t,481,1867)*.046+air(t,1990,3157)*.012
    x*=(pulse*.86+.106)*env(t,.175,.39)
    x+=(.0104*wave(z*26.2)+.004*wave(z*57.71))*(.76+.223*sin(t,1.651))*env(t,.23,.46)
    put(dst,at,x,v,.21*sin(t,.486))
    put(dst,at+.035,x,v*.28,.47*sin(t,.486))
def flight_pass(dst,at,d=1.73,v=1,direction=1):
    t=clock(d);u=t/d
    ph=np.cumsum(619.11-176*np.tanh((u-.48)*6.42)+3.14*sin(t,6.14))/H
    x=(.043*air(t,57,202)+.037*air(t,320,1737)+.021*air(t,2751,5808))
    x+=.016*wave(ph)+.005*wave(ph*2.713)+.009*wave(ph*.562)
    put(dst,at-d*.48,x*env(t,.12,.29)*womp(u,.52,.257),v,.91*direction*np.tanh((u-.48)*5))
    jet_wash(dst,at,.846,v*.82,direction,.78)
