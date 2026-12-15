"""Scene-synchronous electronic score. Shared four notes: B D F# A."""
from studio import *
from dataclasses import dataclass

@dataclass
class Cue:
    at:float
    end:float
    mode:str
    key:str
    first:int
    bars:int
    level:float
    width:float=1.
    @property
    def bar(self):return (self.end-self.at)/self.bars
    @property
    def beat(self):return self.bar/4
    @property
    def length(self):return self.end-self.at

sheet=[
    Cue(0,6.7,"omen","titan",0,4,-21),
    Cue(6.7,13.9,"crest","garden",0,3,-20.0),
    Cue(13.9,45.2,"entry","garden",4,12,-19.6),
    Cue(45.2,56.6,"train","neon",12,4,-20.9),
    Cue(56.6,62,"turn","road",30,3,-20.6),
    Cue(62,94,"road","road",0,16,-18.8),
    Cue(94,98.2,"ocean","neon",24,2,-23.1),
    Cue(98.2,114.6,"flight","ride",8,8,-18.8),
    Cue(114.6,120.7,"glide","road",21,3,-20.6),
    Cue(120.7,125.5,"blocks","garden",32,2,-21.8),
    Cue(125.5,134,"quake","chase",28,4,-21.1),
    Cue(134,146,"prism","ride",16,6,-20.1),
    Cue(146,158,"tower","titan",16,6,-20.5),
    Cue(158,170,"pull","neon",24,6,-20.8),
    Cue(170,182,"storm","chase",8,6,-19.8),
    Cue(182,188.5,"restore","garden",6,3,-20.1),
    Cue(188.5,194.5,"danger","chase",28,4,-20.8),
    Cue(194.5,204.5,"spider","chase",0,6,-19.35),
    Cue(204.5,209.5,"reward","garden",2,2,-20.4),
    Cue(209.5,219.5,"wings","chase",8,6,-19.55),
    Cue(219.5,229.5,"iron","titan",0,6,-19.5),
    Cue(229.5,239.5,"magma","chase",18,6,-19.1),
    Cue(239.5,249.5,"bell","titan",10,6,-19.3),
    Cue(249.5,259.3,"air1","ride",32,6,-19.5),
    Cue(259.3,276.5,"air2","chase",38,10,-19.0),
    Cue(276.5,289.5,"dragon","titan",8,8,-18.9),
    Cue(289.5,300.8,"ride","road",8,6,-18.8),
    Cue(300.8,314.0,"breach","titan",24,8,-20.6),
    Cue(314.0,318.8,"sign","garden",4,2,-20.5),
]
kit=set('thum sn clack wood hat open shaker crash hit high boom reverse'.split())
bass=set('sub grit anvil bend'.split())
hats=set('hat open shaker crash'.split())
boss=set('spider wings iron magma bell dragon'.split())

@lru_cache(maxsize=120)
def swell(m,cut=2200):
    """Detuned, stereo saw choir with a horn-like bloom."""
    t=clock(4.5)
    stack=stereo(4.5)
    hz=midi(m)
    for j,det in enumerate([-.127,.093,-.032,.019,-.19,.171]):
        p=hz*2**(det/12)*t-.085*np.exp(-32*t)+.032*sin(t,4.85+j*.084)
        x=saw(p+.383*j)+.27*saw(2*p+.877*j)
        stack[:,j%2]+=x.astype(f)
    stack[:]=np.tanh(.69*stack+.24*sin(t,hz)[:,None])
    stack[:]=filt(stack,cut,'low',3)
    return stack*env(t,.095,.71,.147).astype(f)[:,None]

def choir(dst,start,tones,length,level,cut=2200):
    for j,m in enumerate(tones):
        x=swell(m,cut)[:smp(length+.38)].copy();gate_ends(x,.009,.39)
        put(dst,start+j*.009,x,level*(1 if j<2 else .77))

def brand(dst,length,final):
    # A bright, immediately recognizable three-note turn at both logo hits.
    for j,(at,m,dur) in enumerate([(0,71,.45),(.32,74,.38),(.64,78,.9),(1.54,81,.66),(2.22,78,.52),(2.64,76,.35),(3.03,74,1.32)]):
        for k,p,v,df in [('silk',-.12,.197,0),('tine',.2,.115,-12),('bamboo',.18,.09,0)]:
            play(dst,at,k,m+df,v,dur,p,.35)
            play(dst,at+.293,k,m+df,v*.22,dur,-.56,.49)
            play(dst,at+.605,k,m+df,v*.12,dur,.69,.61)
    for at,notes in [(0,[43,50,54,59,62,69]),(1.55,[45,52,57,61,64]),(3.04,[38,45,54,57,62,66])]:
        choir(dst,at,notes[1:],1.39,.039,1840)
        for j,m in enumerate(notes):
            play(dst,at+j*.013,'pad',m,.091,1.585,.17*(-1)**j,.45)
        play(dst,at,'sub',notes[0]-12 if notes[0]>40 else notes[0],.282,1.32,0,.32)
        play(dst,at,'thum',0,.21)
    if not final:
        choir(dst,4.7,[40,52,55,59,62],1.03,.038)
        choir(dst,5.92,[45,52,57,59,64],1.07,.04)
        for j,n in enumerate([69,71,74,78,76,74,73,71]):
            play(dst,4.75+j*.303,'tine',n,.125,.33,.12*(-1)**j,.22)
            play(dst,4.92+j*.303,'wire',n,.097,.26,-.3*(-1)**j,.21)
            if j%2==0:play(dst,4.75+j*.303,'thum',0,.232,1)
            else:play(dst,4.75+j*.303,'open',0,.076,1,-.29)
        play(dst,4.74,'sub',40,.233,1.095)
        play(dst,5.94,'sub',33,.243,1.11)

def render(c):
    d=c.length;bar=c.bar;key=c.key;b=c.beat;mode=c.mode
    length=d+1.42
    mix=stereo(length)
    mid=stereo(length)
    lo=stereo(length)
    drums=stereo(length)
    impact=[]
    if mode in ('crest','sign'):brand(mid,d,mode=='sign')
    elif mode=='omen':
        for j,at in enumerate([0,1.5,3.48,4.99]):
            root=[35,35,31,30][j]
            choir(mid,at,[root+12,root+19,root+24],1.58,.074,1240)
            play(lo,at,'sub',root,.24,1.54,0,.35)
            play(mid,at+.023,'temple',root+24,.175,1.8,-.26,.64)
            play(drums,at,'hit',root,.31)
            play(drums,at,'boom',0,.255)
            if j<3:
                play(mid,at,'brass',[59,62,66][j],.161,1.63,.147,.38)
                play(mid,at+.193,'brass',[59,62,66][j]-12,.127,1.36,-.225,.41)
        for j in range(15):
            a=3.27+.206*j
            play(mid,a,'fm',[59,62,66,71][j%4],.056+.0026*j,.19,(-1)**j*.33)
            play(drums,a,'high',43+.72*j,.041+.004*j,.22,(-1)**j*.33)
    else:
        for j in range(c.bars):
            q=library['score'][key][(c.first+j)%64]
            ratio=bar/q['dur']
            accent=mode in boss and j==0
            for e in q['out']:
                k=e['k'];p=e['pan']*c.width; m=e['m'];v=e['v']; a=j*bar+e['t']*ratio
                if a>d:continue
                if k in kit: dst=drums
                elif k in bass: dst=lo
                else:dst=mid
                if k in hats:v*=.81
                if k=='clack':v*=.88
                if k=='anvil':v*=.72
                if k=='crash':v*=.72
                if k=='thum':v*=1.08
                if k=='wire':v*=.8
                if k=='tine':v*=.86
                if k=='grit':v*=.87
                if k=='open' and (j%2==0): v*=.93
                if mode=='entry':
                    if j==0 and dst is drums:v*=.22
                    if 20.4<=c.at+a<=25.6 and k in ('wood','sn','clack'):v*=.54
                    if 25.6<=c.at+a<=30.8 and k=='bamboo':k='fm'
                    if c.at+a>=39.9 and k in hats:v*=.4
                if mode=='train' and j==0 and k in kit:v*=.39
                if mode=='turn':
                    if j==0 and k in kit and k!='reverse':v*=.24
                    if k in ('night','fm'): v*=.64
                if mode=='road':
                    if j==7 and e['t']>1.66:continue
                    if j==15 and e['t']>1.5 and dst is drums:continue
                if mode=='ocean' and dst is drums:continue
                if mode=='flight':
                    if k=='volt' and j>=4:
                        play(mid,a+.019,'brass',m-12,.061,e['d']*ratio,p-.26,.13)
                if mode in ('glide','blocks') and k in kit:v*=.54
                if mode=='blocks' and k in ('silk','tine','sn','sub'):v*=.76
                if mode=='quake' and dst is lo:v*=.69
                if mode=='pull' and dst is drums:v*=.58
                if mode in ('restore','reward') and dst is drums:v*=.67
                if mode=='danger' and j==0 and dst is drums:v*=.62
                if mode=='ride':
                    if k in hats:v*=.68
                    if k=='fm':k='bamboo'
                    if k=='wire':v*=.73
                if mode=='breach':
                    if j>=6 and k in kit:continue
                    if k in ('grit','anvil','bend'):v*=.64
                    if j<2 and k in kit:v*=.48
                if mode=='air2' and 4<=j<6 and k in kit:v*=.47
                if accent and (k in kit or k in bass):v*=.355
                if accent and k in ('brass','volt'):v*=.43
                if k=='thum':impact.append(a)
                play(dst,a,k,m,v,e['d']*ratio,p,e['fade'])
            # Motif-specific embellishments, anchored to the outgoing shot.
            if mode=='turn':
                for n in range(8):
                    play(drums,j*bar+n*b/2,'sn',0,.025+.071*j*(n+1)/8,.25,.14*(-1)**n)
                    play(mid,j*bar+n*b/2,'wire',[59,66,71,73,74,78,81,83][n],.049+.026*j,.22,.33*(-1)**n)
            if mode in ('road','flight','ride','air1','air2'):
                if key=='chase':ch=[35,35,31,33,35,31,38,33,35,35,31,30,31,33,35,30]
                else:ch=[35,31,38,33,35,31,40,33,31,33,35,30,31,33,35,37]
                root=ch[(c.first+j)%16]
                for k in range(4):
                    if mode=='air2' and j in [4,5]:continue
                    if mode in ('flight','road','ride'):
                        play(lo,j*bar+(k+.537)*b,'grit',root,.067,b*.34,0,.099)
                third=3 if root in (30,35,40) else 4
                chord=[root+12,root+19,root+24+third,root+31]
                if root==37:chord=[45,52,61,64]
                if root==33 and (c.first+j)%16==7:chord=[45,52,59,62]
                if mode in ('ride','air1','air2') or j%8>=4:
                    choir(mid,j*bar,chord,bar-.24,.037 if mode!='ride' else .065,2630)
                if mode=='ride':
                    play(mid,j*bar,'temple',root+24,.094,bar,.18,.38)
                    for n,pitch0 in enumerate([chord[1],chord[2],chord[3],chord[2]]):
                        play(mid,j*bar+n*b,'tine',pitch0+12,.115,.64,.264*(-1)**n,.4)
            if mode=='ocean':
                for h,m in enumerate([74,69,76,71]):
                    play(mid,j*bar+h*b,'silk',m,.125,.85,(-1)**h*.39,.48)
            if mode=='prism':
                for h,m in enumerate([71,78,83,81,78,76,74,71]):
                    play(mid,j*bar+h*b/2,'silk',m,(.065 if j%2 else .085),.21,(-1)**h*.38,.14)
            if mode=='pull':
                for h,m in enumerate([47,54,59,62]):
                    a=j*bar+h*b
                    play(mid,a,'bend',m,.105,b*.74,.28*(-1)**h,.12)
                    play(mid,a+.125,'night',m+12,.075,.45,-.24*(-1)**h,.13)
            if mode in ('tower','storm','wings','magma','iron','danger','bell','dragon','breach'):
                if key=='titan':ch=[35,35,31,30,35,35,40,30,31,33,35,35,31,33,30,30]
                else:ch=[35,35,31,33,35,31,38,33,35,35,31,30,31,33,35,30]
                root=ch[(c.first+j)%16]
                if j==0 and mode in boss:
                    play(mid,.006,'temple',47,.194,bar,0,.64)
                    for h,m in enumerate([59,62,66]):
                        play(mid,b*(.75+h*.75),'fm',m,.146,.32,.24*(-1)**h,.23)
                    play(drums,0,'boom',0,.213)
                elif j%2==0 or mode in ('dragon','iron','bell'):
                    choir(mid,j*bar,[root+12,root+19,root+24],bar-.43,.042 if mode=='dragon' else .03,1540)
                if mode in ('magma','dragon','storm','iron') and j>0:
                    for h in [0,1.5,2.25,3.25]:
                        play(mid,j*bar+h*b,'brass',root+12,.095,.175,.23,-0.+.138)
                        play(mid,j*bar+h*b+.022,'wire',root+19,.122,.249,-.294,.178)
                if mode=='magma' and j>=2:
                    play(mid,j*bar,'temple',root+24,.122,bar*.7,.064,.175)
            if mode in ('restore','reward'):
                for h,m in enumerate([62,66,69,74,78,81]):
                    play(mid,j*bar+h*b*.5,'silk',m,.087,.46,(-1)**h*.42,.2)
            if mode in ('danger','quake') and j>=1:
                for h in range(8):
                    play(drums,j*bar+h*b/2,'sn',0,.057+.037*(h%2)+.015*h,.22,(-1)**h*.28)
            if mode=='dragon':
                if j>=2 and j<7:
                    for h,m in enumerate([71,74,78,76] if j%2==0 else [71,78,81,78]):
                        play(mid,j*bar+h*b,'volt',m,.12,.31,-.18,.154)
    # Perceptual headroom around each musical kick. Centre the low end.
    gain=np.ones(len(mix),dtype=f)
    for a in impact:
        i=smp(a);stop=min(len(gain),i+smp(.182))
        if stop>i:
            y=1-np.exp(-np.arange(stop-i)/(H*.062))*.301
            gain[i:stop]=np.minimum(gain[i:stop],y)
    mid*=(.32+.68*gain)[:,None]
    lo*=gain[:,None]
    if mode in ('prism','flight','turn','road','ride'):mid[:]=mid+.079*filt(mid,1650,'high')
    wet(mid, .23 if mode in ('crest','omen','sign','ride','ocean') else .166,1.47,6940,259)
    wet(drums,.128,.475,6070,319)
    mix[:]=mid+lo+drums
    mix=filt(mix,32,'high')
    if mode=='ocean':
        mix[:]=filt(mix,1030,'low',3)
    if mode in ('train','blocks'):
        mix[:]=filt(mix,7120,'low',2)
    level=rms(mix[:smp(d)])
    mix*=amp(c.level)/level
    # Give the image space to breathe across hard edits and finales.
    t=clock(length)
    accents={
        'omen':[(0,.76),(.32,1),(.98,.71),(1.49,.69),(1.55,1.13),(5.96,.96),(6.46,.12),(6.72,.01)],
        'crest':[(0,.96),(3.6,1),(4.62,.88),(5.53,.93),(7.2,1.12)],
        'entry':[(0,.81),(.57,1),(6.5,.96),(11.62,1),(12.41,.86),(15.46,.98),(26.1,1.03),(26.61,.81),(31.3,.79)],
        'train':[(0,.81),(2.42,.96),(8.83,1.01),(11.4,.66)],
        'turn':[(0,.72),(1.29,.59),(2.67,.88),(4.96,1.09),(5.18,.31),(5.4,.06)],
        'road':[(0,.98),(15.57,.98),(15.89,.23),(16,.87),(31.31,1),(31.95,.4)],
        'ocean':[(0,.7),(.6,.96),(3.57,1),(4.16,.58)],
        'glide':[(0,.96),(3.6,.81),(5.82,.62),(6.1,.38)],
        'quake':[(0,.67),(1.14,.81),(5.2,1.1),(7.45,1),(8.5,.81)],
        'pull':[(0,.89),(4.4,1),(8.18,.69),(10.5,.95),(11.84,.46)],
        'restore':[(0,.7),(1.54,.52),(1.75,1.12),(5.8,1),(6.45,.56)],
        'danger':[(0,.81),(.42,.66),(3.2,.96),(5.58,1.13),(5.92,.39)],
        'air2':[(0,1),(5.68,1),(7.1,.81),(8.76,.81),(10.5,1.14),(16.34,1.12),(17.07,.27)],
        'dragon':[(0,.74),(1.52,.76),(1.78,1.05),(7,.99),(9.59,1.03),(10.98,.98),(11.48,.33),(12.85,.12)],
        'ride':[(0,.91),(.33,1.1),(8.7,1.03),(10.6,.96),(11.3,.6)],
        'breach':[(0,.83),(1.57,.79),(3.44,1),(6.29,.94),(9.19,.81),(10.77,.68),(12.22,.46),(13.2,.29)],
        'sign':[(0,.92),(1.3,.98),(3.51,1),(4.64,.62),(4.78,.08)]
    }
    if mode in accents:mix*=tab(t,accents[mode])[:,None]
    elif mode in boss:mix*=tab(t,[(0,.72),(1.42,.69),(1.71,1.08),(7.93,1),(9.67,.78)])[:,None]
    if mode=='sign':mix[smp(d):]=0;gate_ends(mix[:smp(d)],.005,.245)
    else:gate_ends(mix,.003,.591)
    return mix

def run():
    score=stem('score.f32')
    start=time.time()
    timeline_data=[]
    for j,c in enumerate(sheet):
        assert abs(c.at-(sheet[j-1].end if j else 0))<.001
        g=render(c)
        put(score,c.at,g)
        timeline_data.append({**vars(c),'bpm':round(60/c.beat,3)})
        print(f"{c.at:6.1f} {c.mode:9} {c.key:7} {c.bars:2} bars {60/c.beat:6.2f} bpm   {db(rms(g[:smp(c.length)])):5.2f} dBFS   CPU elapsed {time.time()-start:.2f}s",flush=True)
    gate_ends(score,.006,.192)
    report('score',score);score.flush()
    save('music_cues.json',timeline_data)
    save('timeline.json',timeline)

if __name__=='__main__':run()
