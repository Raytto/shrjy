"""Independent ambient, authored scene accents and camera transitions. Split from captured game events."""
import foley as fx
from foley import *

def subway(dst,s):
    # Approach, brakes, boarding, traction, short run in the tunnel, arrival.
    duration=11.4
    t=clock(duration)
    curve=tab(t,[(0,.41),(1.08,.51),(2.88,1),(4.21,.19),(4.43,.06),(6.41,.061),(7.96,.27),(8.15,.84),(9.34,.98),(9.79,.16),(10.42,.1),(11.4,.046)])
    speed=tab(t,[(0,1),(1.94,.91),(2.78,.73),(4.1,.136),(4.32,0),(6.81,0),(8.21,.89),(9.41,1),(9.78,.31),(10.19,.01)])
    for p in [-.49,.51]:
        z=np.cumsum(29+(41+p*.694)*speed+.516*sin(t,.852))/H
        x=.028*air(t,61,267)+.013*air(t,503,1941)+.013*wave(2*z)+.009*wave(3.02*z)
        y=.011*wave(4.045*z+.129*wave(z*.519))+.009*wave(8.18*z)
        x+=y*(.68+.31*sin(t,1.78))
        pan=p*.824+.38*np.tanh((t-2.1)*1.041)
        put(dst,s,x*curve*env(t,.067,.279),1,pan)
    for j,a in enumerate([.51,.613,1.026,1.121,1.617,1.737,2.26,2.387,3.06,3.24,7.91,8.065,8.657,8.784,9.25,9.375]):
        play(dst,s+a,'thud',0,.35,.17,j%2*.41-.205,.061,.74+.113*(j%3))
        play(dst,s+a+.017,'steel',0,.165,.11,.467*(-1)**j,.09,.61)
    for a,d in [(2.83,1.64),(9.467,.66)]:
        t=clock(d)
        z=glide(t,1318,909)+.614*sin(t,6.63)
        x=.013*(wave(z)+.61*wave(z*1.724))+.004*air(t,1660,3260)
        put(dst,s+a,x*env(t,.273,.453),1,.26)
    for j,a in enumerate([4.32,7.199,9.992]):
        v=.92 if j==0 else .69
        t=clock(.677)
        z=glide(t,137 if j==1 else 275,278 if j==1 else 137)
        x=.034*wave(z)+.024*air(t,246,1120)+.015*air(t,1782,4384)
        put(dst,s+a,x*env(t,.048,.136),v,.191*(-1)**j)
        play(dst,s+a+.607,'thud',0,.634*v,.214,.248,.079,.747)
        play(dst,s+a+.591,'steel',0,.187*v,.21,-.31,.17,1.181)
    for a in (4.28,9.788):
        for j,m in enumerate([72,79]):
            play(dst,s+a+.21*j,'tine',m,.081,.42,.127,.38)
            play(dst,s+a+.21*j,'night',m,.047,.33,-.273,.48)
    jet_wash(dst,s+5.93,.42,.46)
    jet_wash(dst,s+7.925,.48,.79,-1)
    jet_wash(dst,s+9.725,.422,.58)

def everyday(dst):
    gust(dst,6.7,7.16,.586)
    jet_wash(dst,10.2,.731,.94,-1,1.21)
    gust(dst,13.91,3.83,.39)
    for a,p in [(14.6,.467),(15.56,-.437),(40.22,-.63),(43.1,.56)]:
        play(dst,a,'chirp',0,.31,.66,p,.17,1.036)
        play(dst,a+.15,'coo',0,.199,.731,-p,.131,1.1)
    play(dst,17.78,'creak',0,.218,.35,.25,.14,1.32)
    jet_wash(dst,18.14,.66,.355,1,.674)
    # Table edges, an initial cluster, then the rebounds.
    for j,d in enumerate([58,64,64.6,65.8,66,67.34,69.8,73,77,84,95,99]):
        a=offset[3]+d/30
        p=.526*math.sin(j*1.91)
        gain=(1-.03*j)*(.66 if j in [0,1] else .44)
        ping(dst,a,1359+135*math.sin(.95*j),gain,p,.123,62)
        ping(dst,a+.002,677+64*math.sin(1.43*j),gain*.69,p,.093,74)
        if j in [0,1,10]:play(dst,a,'wood',0,gain*.24,.095,p,.022,1.33)
    for j,n in enumerate([71,78,83,81,78,74]):
        a=offset[4]+(52+2.31*j)/30
        t=clock(.116)
        x=.056*np.tanh(4*sin(t,midi(n)))*env(t,.0007,.068,4.67)
        put(dst,a,x,1,.19*(-1)**j)
    for d in (96,122):jet_wash(dst,offset[4]+d/30,.28,.39,1 if d==96 else -1,1.55)
    for j,d in enumerate([29,90]):
        a=offset[5]+d/30
        play(dst,a,'ravel',0,.496,.38,.222,.1,1.41-j*.316)
        if j==0:
            for f0 in [0,.067,.12,.21,.26]:
                t=clock(.046)
                put(dst,a+f0,air(t,1702,6526)*env(t,.001,.021,21),.026,.41*sin(f0,1))
        else:
            t=clock(.659)
            put(dst,a,air(t,251,812)*env(t,.022,.127,1.27),.029,-.46)
            for k in range(6):play(dst,a+.071*k,'bloop',0,.134,.192,.045*k,.016,.68+.075*k)
        flare(dst,a+.14,.57,69+2*j,.076,3)
    for i,d in enumerate([55,86,115,120,141]):
        a=offset[6]+d/30
        ping(dst,a,692+132*(i%3),.831,.36*(-1)**i,.116,39)
        ping(dst,a+.025,1525-170*(i%3),.408,.51*(-1)**i,.156,41)
    gust(dst,40,5.23,.241)
    for j in range(3):
        a=40.32+1.39*j
        play(dst,a,'bloop',0,.211,.28,.37*(-1)**j,.032,1.29+.071*j)
    subway(dst,offset[37])

def travel(dst):
    play(dst,57.9,'thud',0,.761,.17,-.127,.13,.632)
    t=clock(.937)
    x=wave(glide(t,28,86))+.46*wave(glide(t,46,269))
    put(dst,57.934,x*env(t,.113,.28),.067,-.064)
    build(dst,61.98,1.63,.826)
    for n,k in [(9,123),(10,113),(11,77),(12,142)]:
        jet_wash(dst,offset[n]+k/30,.52,.721,(-1)**n,1 if n!=12 else .653)
    for a,dir,v in [(63.72,-1,.551),(66.55,-1,.536),(72.01,1,.421),(76.41,1,.594),(81.149,-1,.524),(84.36,1,.62)]:
        jet_wash(dst,a,.598,v,dir,.623)
    build(dst,89.55,.96,.593)
    gust(dst,89.474,1.342,1.16,.081,.11)
    water(dst,90.6,3.85,1.26,.086,.571,.97)
    punch(dst,90.6,.703,.18,106)
    # The upper band disappears for four seconds under water.
    t=clock(4.29)
    for p in [-.46,.46]:
        x=.032*air(t,57,161)+.014*air(t,164,742)
        put(dst,93.975,x*env(t,.114,.26),1,p)
    for j in range(36):
        t=clock(.271)
        f0=rng.uniform(217,1056)
        x=wave(glide(t,f0,1.42*f0))*env(t,.008,.098,24)
        put(dst,94+rng.uniform(.009,3.821),x,rng.uniform(.008,.043),rng.uniform(-.821,.821))
    water(dst,98.162,7.67,1.265,.24,1.67)
    gust(dst,98.147,5.44,.68)
    rotor(dst,103.29,5.417,1.118)
    gust(dst,103.443,10.914,.88)
    flight_pass(dst,108.926,1.8,1.106,1)
    flight_pass(dst,112.683,1.653,.823,-1)
    gust(dst,114.573,5.96,.471)
    for a in [117.733,119.1]:jet_wash(dst,a,.463,.64,1,1.242)

def urban(dst):
    # Individual strikes lead into four distinct landmark sequences.
    for j,d in enumerate([11,30,49,68,88,108]):
        a=offset[18]+d/30
        play(dst,a,'snap',0,.482,.105,.03,.026,1.119)
        play(dst,a+.037,'mortar',0,.325,.281,.249,.18,1.052+.192*math.sin(j))
        shards(dst,a+.075,.53,.37,4)
    # Track through the opening and pin the fragments to the glass crossing.
    jet_wash(dst,offset[18]+72/30,.569,.513,1,1.17)
    shards(dst,offset[18]+108/30,.733,.684,14)
    for j,d in enumerate([14,42,70]):
        a=offset[19]+d/30
        punch(dst,a,.861,-.059,69)
        jet_wash(dst,a+.139,.394,.794,1,.88)
    crumble(dst,offset[19]+2.867,1,5.161)
    for cut in [87,162,210]:jet_wash(dst,offset[19]+cut/30,.457,.529,-1,.736)
    jet_wash(dst,offset[20]+310/30,.616,.584,1,1.258)
    jet_wash(dst,offset[22]+57/30,.412,.526,1,1.097)
    for k,[hand,attack,watch,late] in enumerate([(84,116,172,244),(85,121,193,255),(102,125,187,258),(90,117,178,227)]):
        base=offset[20+k]
        for cut in [hand,watch,late]:jet_wash(dst,base+cut/30,.485,.67,(-1)**(cut+k),.943)
        if k==0:
            t=clock(1.742)
            p=glide(t,246,872)+.061*sin(t,17.49)
            x=(wave(p+.072*wave(2.31*p))+.27*wave(1.501*p))
            x*=.048*(.63+.36*sin(t,13.741))*env(t,.016,.4)
            put(dst,base+attack/30,x,.73,.276)
            shards(dst,base+4.381,1.126,3.473,36)
        elif k==1:
            for f0 in [121,149,177]:punch(dst,base+f0/30,.724,.03,68)
            shards(dst,base+4.864,.96,3.71,59)
        elif k==2:
            t=clock(4.181)
            p=glide(t,63,242)+.091*sin(t,8.484)
            x=(.067*wave(p)+.024*wave(1.501*p)+.017*air(t,197,1794))*env(t,.14,.426)
            put(dst,base+attack/30,x,.91,.673*sin(t,.79))
            for j in range(6):jet_wash(dst,base+4.441+.57*j,.51,.586,(-1)**j,.71+j*.076)
        else:
            t=clock(1.884)
            x=.037*air(t,308,1848)*env(t,.047,.287)*clip(sin(t,11.29))
            put(dst,base+attack/30,x,.87,-.24)
            ember(dst,base+6.994,3.716,.74)
        crumble(dst,base+[5.187,5.77,5.11,4.986][k],.896,[5.621,5.136,5.864,5.766][k])
    build(dst,183.652,1.274,1.015)
    punch(dst,183.671,.934)
    flare(dst,183.698,1.002,59,.119,8)
    for j in range(12):
        play(dst,183.66+.086*j,'plank',0,.244,.156,-.4+.067*j,.06,.61+.052*j)

def alert(dst,at,b):
    punch(dst,at+.021,.731,-.13,65)
    # Two pulse alarms on the card, followed by a sustained rise to the reveal.
    for j in range(2):
        t=clock(.369)
        f0=midi([71,74,69,66,62,59][b]);z=f0*t
        x=wave(z+.028*sin(t,16.93))+.36*wave(z*2.014)+.42*wave(z*.5)
        x*=env(t,.008,.067,3.67)
        put(dst,at+.151+j*.494,x,.067,.115*(-1)**j)
        play(dst,at+.092+j*.494,'snap',0,.23,.109,-.1,.16,1.11)
    build(dst,at+1.984,1.48,.934)
    punch(dst,at+2.008,1.163,-.078,69-b*1.7)
    jet_wash(dst,at+2,.791,.944,(-1)**b,.986)

def showdown(dst):
    build(dst,188.508,1.44,.997)
    play(dst,188.919,'steel',0,.398,.799,.027,.28,.591)
    hero_bell(dst,188.963,.761,293.6648)
    for b,n in enumerate([26,28,29,30,31,34]):
        at=offset[n];alert(dst,at,b)
        jet_wash(dst,at+(121 if b==5 else 124)/30,.317,.742,-1,.76)
        if b==0:
            for j in range(12):
                a=at+2.099+j*.176
                play(dst,a,'snap',0,.412,.109,.43*(-1)**j,.082,.74+.103*(j%4))
                play(dst,a+.038,'thud',0,.375,.14,.312*(-1)**j,.064,.713+.119*(j%3))
            dragon(dst,at+2.158,1.48,.661,-.21,1.859,True)
        if b==1:
            for j in range(11):
                wing(dst,at+2.113+.452*j,.774,.45*math.sin(j*.095))
            t=clock(3.41)
            p=np.cumsum(117.43+22.48*sin(t,1.442)+4.16*sin(t,24.13))/H
            put(dst,at+2.16,(wave(p)+.21*wave(p*3))*env(t,.33,.35),.028,.633*sin(t,.58))
        if b==2:
            for j in range(7):
                a=at+2.106+j*.627
                play(dst,a,'steel',0,.564,.49,.38*(-1)**j,.248,.671)
                punch(dst,a,.474,.176*(-1)**j,86)
            dragon(dst,at+2.387,1.519,.697,.187,.93)
        if b==3:
            ember(dst,at+2.142,5.693,.676)
            dragon(dst,at+2.061,1.934,.751,.185,1.27)
        if b==4:
            hero_bell(dst,at+2.042,.966,146.832)
            dragon(dst,at+2.04,2.289,.971,-.119,.774)
            play(dst,at+3.174,'grind',0,.692,1.84,.206,.389,.71)
        if b==5:
            dragon(dst,at+2.018,2.63,1.079,.076,.889,True)
            for j in range(6):wing(dst,at+2.031+j*1.397,.943,.16*(-1)**j)
            ember(dst,at+4.514,2.245,.776)
            build(dst,at+7.836,1.069,.91,30)
            dragon(dst,at+9.44,1.723,.804,.13,.81)
            punch(dst,at+356/30,1.374,.052,65)
            shards(dst,at+356/30,.899,.852,26)
    flare(dst,204.559,.781,71,.081,6)
    flare(dst,208.698,.611,66,.082,5)
    rotor(dst,249.413,9.927,1.037,False)
    gust(dst,249.41,10,.638)
    gust(dst,259.228,17.348,.991)
    turbo(dst,259.299,17.119,.53,-.044)
    for a,v,sign in [(259.689,1.113,1),(264.021,1.018,-1),(267.89,.79,1),(269.97,.94,-1),(273.93,.847,1)]:
        flight_pass(dst,a,1.577,v,sign)
    build(dst,276.461,1.829,.81,30)
    # A final melodic turn lands on the unlock.
    flare(dst,289.491,1.332,71,.099,7)
    hero_bell(dst,289.597,.611,293.6648)
    punch(dst,291.327,.577,.09,88)
    for j in range(8):wing(dst,291.371+j*1.177,.956,.21*(-1)**j)
    gust(dst,291.453,9.393,1.171,.84,.46)
    build(dst,296.339,1.13,.678)
    dragon(dst,296.34,1.835,.616,.12,1.09)
    ember(dst,296.437,3.88,.94)

def title_and_dam(dst):
    punch(dst,0,1.09,-.036,73)
    hero_bell(dst,.114,.76,246.94)
    build(dst,1.493,1.35,1.029)
    dragon(dst,1.496,2.47,1.191,-.04,.889,True)
    punch(dst,1.501,1.074,.053)
    for d in [1.782,3.008,4.208]:wing(dst,d,.866)
    ember(dst,4.351,1.757,.947)
    jet_wash(dst,4.44,.726,.814,1,.793)
    build(dst,6.549,1.389,1.039)
    punch(dst,6.7,1.124,0,83)
    hero_bell(dst,6.711,.947,493.883)
    gust(dst,300.79,3.14,.65)
    for n in [68,175,245,308,384]:
        jet_wash(dst,offset[36]+n/30,.53,.594,(-1)**n,.831)
    for j,k in enumerate([95,125,155]):
        a=offset[36]+k/30
        punch(dst,a,.811)
        punch(dst,a+.417,1.063,.096*(-1)**j)
        rubble=1.472+.126*j
        crumble(dst,a+.441,.573,rubble)
    water(dst,304.366,11.84,1.677,1.68,2.69,1.314)
    water(dst,306.421,7.31,1.121,.66,1.611,.975)
    # Two tiny car-horn yelps as the wave takes the truck.
    for a,d in [(307.012,.224),(307.337,.372)]:
        t=clock(d)
        x=(.049*sin(t,370)+.037*sin(t,442)+.012*sin(t,742))*env(t,.026,.046)
        put(dst,a,x,.921,-.31)
    build(dst,315.79,1.176,.684,38)
    jet_wash(dst,315.8,.551,.741,-1,.91)
    punch(dst,315.8,.772,0,83)
    hero_bell(dst,315.808,.74,493.883)
    play(dst,316.329,'tine',78,.106,.63,-.217,.481)
    play(dst,316.739,'tine',74,.147,.93,.147,.694)

def render():
    d=stem('foley.f32')
    for idx in [1,2,3,4,5,6,7,37,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,27,32,33,35,36]:
        v=.466 if idx in (3,4,5,6,7) else .69
        transition(d,idx,v,.66 if idx in (13,20,21,35,36) else 1.15)
    start=time.time()
    for fn in (title_and_dam,everyday,travel,urban,showdown):
        fn(d);print(fn.__name__, round(time.time()-start,2), flush=True)
    for k in range(0,len(d),H*12):
        if not np.isfinite(d[k:k+H*12]).all():raise ValueError('invalid floating-point signal at '+str(k))
    gate_ends(d,.004,.481)
    d.flush();report('foley',d)
if __name__=='__main__':render()
