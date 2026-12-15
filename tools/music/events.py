"""Recreate captured game events against the exact vertical or horizontal frame clock."""
from studio import *
import studio
import foley as fx
from collections import Counter
from hashlib import sha256
import re

def car(dst,i,motor,seed):
    """Combustion, torque, shift transients, road-noise and separate in-car perspective."""
    style=motor[0][2]
    from_t=motor[0][0]/FPS
    time=clock(reel[i][2]/FPS-from_t)
    d=len(time)/H
    a=t=np.array([e[0]/FPS-from_t for e in motor])
    speed=np.array([abs(e[4]) for e in motor])
    contact=np.array([float(e[5]) for e in motor])
    v=np.interp(time,t,speed);g=np.interp(time,t,contact)
    av=np.interp(time,t,np.gradient(speed)*10) if len(t)>1 else v*0
    throttle=clip(.64+.027*av)*(.7+.3*g)
    if style in (4,7,3):
        scale=.735;shifts=[10,18,27,36];col=.91
    elif i==14:
        scale=.761;shifts=[];col=.79
    elif style==6:
        scale=1.108;shifts=[13,24,34,44];col=.82
    else:
        scale=.925;shifts=[11,21,31,39];col=1
    effective=np.zeros_like(v)
    for z,q in enumerate(shifts):
        # Gear ratio changes are smoothed over 100 ms to keep the engine continuous.
        tr=(speed>q).astype(float)
        shifted=np.where(np.diff(tr)>0)[0]
        for k in shifted:
            now=t[k]*.3+t[k+1]*.7
            if now>.22:
                fx.jet_wash(dst,from_t+now,.216,.334,-1,.814)
                throttle*=1-.53*womp(time,now,.062)
                play(dst,from_t+now+.043,'snap',0,.206,.123,-.273,.059,.749)
        effective+=np.interp(time,t,tr)
    rpm=(33+v*6.591)/(1+.323*effective)
    rpm*=scale*(1+.009*sin(time,.91)+.0053*sin(time,3.493)+.0037*sin(time,10.114))
    if i==14:rpm=92+15*sin(time,.463)+4.454*sin(time,1.739)
    z=np.cumsum(rpm)/H
    x=wave(z)+.394*wave(1.497*z)+.348*wave(2.01*z)+.171*wave(3.007*z)+.141*wave(4.037*z)+.146*wave(6.02*z)
    x=np.tanh(x*(1.38+.28*throttle))
    x=.062*x+.021*wave(z*.502)+.023*fx.air(time,56,281,source=seed)*(.62+.42*wave(z*.51))
    x+=(.014*wave(z*2.997+.123*wave(z*.473))+.009*wave(z*4.016+.26*wave(z*.783)))*throttle
    x+=.0135*wave(z*2.502+.11*wave(z*.47))+.009*wave(z*5.037)
    x*=.68+.531*throttle
    road=(.012*fx.air(time,256,1300,source=seed)+.014*fx.air(time,415,3880,source=seed))*clip(v/21)*g
    wind=(.011*fx.air(time,134,689,source=seed)+.009*fx.air(time,1101,3920,source=seed))*clip(v/31)
    x+=road+wind
    if i in (9,10,11,12):
        cut={9:123,10:113,11:77,12:142}[i]/30
        perspective=smooth((time-cut+.045)/.104)
        if i in (10,12):perspective=1-perspective
        cab=filt(x,665)*.849
        x=cab*(1-perspective)+x*perspective
        pan=.211*perspective*sin(time,.311)
    else:pan=0
    volume=env(time,.091,.165)*col
    if i==12:volume*=1-.84*smooth((time-4.578)/.403)
    if i==14:volume*=.849
    put(dst,from_t,x*volume,1,pan)
    put(dst,from_t+.024,wind*volume,.873,-.552)
    put(dst,from_t+.017,road*volume,.694,.546)

def motor_voice(dst,i,motor,seed):
    if not motor:return
    distinct=Counter(x[3] for x in motor)
    kind=distinct.most_common(1)[0][0]
    if i in (8,9,10,11,12,14):car(dst,i,motor,seed)
    elif i in (15,16,32,33):
        d=reel[i][2]/30;t=clock(d)
        k=1 if i in (15,32) else 0
        a=np.array([e[0]/FPS for e in motor]);s=np.array([abs(e[4]) for e in motor])
        v=np.interp(t,a,s)
        freq=(43 if k else 71)+v*(2.39 if k else 3.27)
        z=np.cumsum(freq)/H
        drive=.015*wave(z)+.021*wave(2.006*z)+.012*wave(z*4.011)
        drive+=.014*fx.air(t,54,366,source=seed)+.009*fx.air(t,1273,3314,source=seed)
        put(dst,0,drive*env(t,.18,.192)*(.55+.34*clip(v/(21 if k else 43))),1,.165*sin(t,.592))

@lru_cache(maxsize=320)
def oscillator(a,b,d,kind):
    t=clock(d);z=glide(t,max(a,.1),max(b,.1))
    if kind=='triangle':x=np.arcsin(wave(z))*.634
    elif kind=='sawtooth':x=saw(z)
    elif kind=='square':x=np.tanh(wave(z)*4.14)
    else:x=wave(z)
    # A slightly longer decay than the browser's exponential envelope for phone speakers.
    x*=env(t,min(d*.15,.009),min(.094,.55*d),4.864/d)
    return x.astype(f)

def tone(dst,at,a,b,d,v,kind,delay,i):
    x=oscillator(a,b,d,kind)
    level=(.261 if max(a,b)<300 else .216)
    if i==37:level=1.77
    if i in (0,34) and a==76:level*=.73
    if i in (20,34) and a==731:level*=1.212
    if i in (28,29,30,31,32,33,34):level*=.864
    put(dst,at+delay,x,min(v,1.7)*level,0)

@lru_cache(maxsize=200)
def noise_shape(a,b,d,hp):
    t=clock(d)
    q=glide(t,max(a,11),max(b,11))
    fac=np.exp(-4.972*t/d)*clip(t/.013)*clip((d-t)/.037)
    hz=np.geomspace(a,b,len(t))
    tone=clip(np.log2(hz/220)/5)
    lo,hi=(.014,.136) if hp else (.044,.103)
    scale=(lo+(hi-lo)*tone)*fac
    return scale.astype(f),tone.astype(f)
def hiss(dst,at,a,b,d,v,delay,hp,seed,i):
    x,y=noise_shape(a,b,d,hp)
    n=seed.standard_normal(len(x),dtype=f)
    lo=norm(filt(n,[53,391],'bandpass'))
    hi=norm(filt(n,[1545,6731],'bandpass'))
    center=norm(filt(n,[307,1729],'bandpass'))
    wavelet=lo*(1-y)+hi*y+center*(.22+1.036*y*(1-y))
    vol=.825 if i<25 else .669
    if i==37:vol=3.2
    put(dst,at+delay,wavelet*x,min(v,2.38)*vol,seed.uniform(-.167,.167))

def game_sound(dst,at,k,v,rate,pan,delay,i):
    if k not in voices:raise KeyError(k)
    level={'foam':1.06,'chirp':1.513,'coo':1.06,'wind':.937,'ravel':.632,'bloop':.718,
       'glass':.775,'steel':.681,'crown':.749,'charge':.592,'grind':.839,'thud':.831,
       'arc':1.055,'call':.818,'plank':.836,'snap':.733,'sparks':.789,'buzz':.752,'mortar':.777}.get(k,.762)
    if i==34 and k=='ravel':level*=.943
    if i==0 and k in ('chirp','coo'):level*=.072
    play(dst,at+delay,k,None,min(.975,v)*level,2.28,pan,.061,max(.23,rate))

def accent(dst,at,k,v,seed,last,i):
    # Captured sfx calls also emit tones and noise. This layer supplies only transients,
    # with a refractory period on heavy hits so simultaneous falls do not stack.
    gap=at-last.get(k,-5);last[k]=at
    p=seed.uniform(-.28,.28)
    if k=='step':fx.step(dst,at,.415*v,p)
    elif k=='fall' and gap>.89:
        fx.punch(dst,at,.322*v,p,82)
        if i not in [19,20,21,22,23,26,28,29,30,31,34,36]:
            play(dst,at,'grind',0,.54*v,1.286,p,.418,.793)
    elif k=='impact':
        fx.punch(dst,at,(.519 if gap>.266 else .198)*v,p,seed.uniform(70,94))
        if gap>.327:play(dst,at+.046,'steel',0,v*.257,.304,p,.176,.711)
    elif k=='pulse' and gap>.081:
        play(dst,at,'snap',0,v*.416,.118,p,.071,1.194)
    elif k=='place':
        play(dst,at,'plank',0,.449*v,.274,p,.144,1.19)
    elif k=='door':
        play(dst,at,'thud',0,.393*v,.191,p,.071,.691)
        play(dst,at+.094,'snap',0,.176*v,.154,p,.087,.815)
    elif k=='splash':
        play(dst,at,'foam',0,.534*v,.716,p,.231,1.2)
    elif k=='bonk':play(dst,at,'thud',0,.513*v,.146,p,.06,1.11)
    elif k=='vortex':
        fx.jet_wash(dst,at+.17,.599,.477,1,.63)

def plate(i,events,version):
    seed=np.random.default_rng(9144+i*199)
    fx.rng=np.random.default_rng(394+i*71)
    studio.rng=np.random.default_rng(12299+i*431)
    dur=reel[i][2]/FPS
    plate=stereo(dur+1.25)
    motor=[];last={}
    # In the air chase the game emits a complete rumble and three long noise
    # tails for each of >60 consecutive hits. Keep every onset on its own frame,
    # then shorten the stacked tails and swing the perspective across the shot.
    swarm={}
    if i==33:
        hits=[e[0] for e in events if e[1]=='sfx' and e[2]=='impact']
        n=0
        for j,frame in enumerate(hits):
            if j and frame-hits[j-1]<=4:n+=1
            else:n=0
            if n or (j+1<len(hits) and hits[j+1]-frame<=4):swarm[frame]=n
    for e in events:
        frame,typ,*data=e
        assert 0<=frame<reel[i][2]
        at=frame/FPS
        if frame in swarm:
            n=swarm[frame]
            sweep=.34*wave(.419*at)
            accent_hit=n%7==0
            if typ=='hiss':
                data[2]*=.819 if accent_hit else .453
                data[3]*=.815 if accent_hit else .571
            elif typ=='tone':
                if data[0]==731:data[3]*=1.91
                elif data[0]==109:
                    data[2]*=.755 if accent_hit else .552
                    data[3]*=.927
            elif typ=='fx' and data[0] in ('charge','ravel'):
                data[3]=sweep
                data[1]*=.964 if accent_hit else .693
            elif typ=='sfx' and data[0]=='impact':
                if accent_hit:fx.punch(plate,at,.219,sweep,98)
                play(plate,at,'snap',0,.12 if accent_hit else .072,.062,sweep,.026,1.25+.06*wave(at*2))
        if typ=='motor':motor.append(e)
        elif typ=='tone':
            tone(plate,at,*data,i)
            if i in (26,28,29,30,31,34) and data[0]==987 and abs(data[1]-996.87)<.1 and 'victory' not in last:
                last['victory']=at
                fx.punch(plate,at,.716,.041,95)
                fx.flare(plate,at+.074,.882,71,.068,4)
        elif typ=='hiss':hiss(plate,at,*data,seed,i)
        elif typ=='fx':game_sound(plate,at,*data,i)
        elif typ=='sfx':accent(plate,at,*data,seed,last,i)
        else:raise KeyError(typ)
    motor_voice(plate,i,motor,seed)
    wet(plate,.194 if i==37 else .128,1.017 if i==37 else .638,5790,195,seed=9212+i)
    plate=filt(plate,36,'high')
    if i==13:plate=filt(plate,1480,'low')
    # Keep impacts strong while preventing stacking events from obscuring the cue.
    profile=envelope(plate)
    hot=gaussian_filter1d(maximum_filter1d(profile,11),6)
    gain=(.089/np.maximum(hot,.089))**.833
    if i in (28,30,37):gain*=1.12
    if i in (8,9,10,11,12,14):gain*=1.38
    if i in (25,26,28,29,30,32,33,34):gain*=1.177
    control(plate,gain)
    gate_ends(plate,.002,.691)
    return plate

def produce(prefix,strict=True):
    # Per-plate cache also invalidates when changing the synthesis algorithm.
    scene_dir=Path('render-cache')
    scene_dir.mkdir(exist_ok=True)
    stamp=sha256(b''.join(Path(a).read_bytes() for a in ['events.py','studio.py','foley.py','bank/index.json'])).hexdigest()
    dest=stem(prefix+'-game.f32')
    metadata=[]
    dropped=[]
    start=time.time()
    for n,idx in enumerate(order):
        name=f'{prefix}9_{idx:02d}'
        path=film/(name+'-events.json');state=film/(name+'.ok')
        if not path.is_file() or not state.is_file():
            dropped.append(idx)
            if strict:raise RuntimeError('No certified events for '+name)
            continue
        raw_data=path.read_bytes();events=json.loads(raw_data.decode('utf-8-sig'))
        receipt=read(state)
        assert len(events)==receipt['events'] and reel[idx][2]==receipt['length']
        assert receipt['scene']==reel[idx][0]
        uid=sha256(raw_data+str(idx).encode()+stamp.encode()).hexdigest()[:22]
        file=scene_dir/(uid+'.f32')
        size=smp(reel[idx][2]/FPS+1.25)
        if file.exists() and file.stat().st_size==size*8:
            pcm=block(file,length=size)
        else:
            pcm=plate(idx,events,prefix)
            assert len(pcm)==size and np.isfinite(pcm).all()
            pcm.tofile(file)
        put(dest,offset[idx],pcm)
        row=dict(id=idx,timestamp=offset[idx],take=name,frames=receipt['length'],visual=receipt['digest'],sha256=sha256(raw_data).hexdigest(),events=len(events),types=Counter(e[1] for e in events),rms=round(db(rms(pcm)),2))
        metadata.append(row)
        print(name,reel[idx][0],len(events),'events',row['rms'],'dBFS',round(time.time()-start,2),flush=True)
    gate_ends(dest,.008,.423);dest.flush()
    print('Missing:',dropped,flush=True)
    report(prefix+'-game',dest)
    save(prefix+'-cues.json',dict(version=prefix,seconds=duration,frames=round(duration*FPS),samples=N,missing=dropped,takes=metadata))
if __name__=='__main__':
    for v in ('p','w'):
        if v in sys.argv or not {'p','w'}.intersection(sys.argv):produce(v,'--preview' not in sys.argv)
