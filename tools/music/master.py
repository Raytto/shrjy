"""Final side-chain, colour, loudness and true-peak-safe limiter."""
from studio import *
from hashlib import sha256
from scipy.ndimage import minimum_filter1d
import subprocess

def lufs(x):
    # K weighting as per BS.1770 at 48 kHz. Stereo, 400 ms blocks, 75% overlap.
    sos=np.array([[1.53512485958697,-2.69169618940638,1.19839281085285,1,-1.69065929318241,.73248077421585],[1,-2,1,1,-1.99004745483398,.99007225036621]],dtype=np.float64)
    hz=H//10;b=[]
    zi=np.zeros((len(sos),2,2))
    for k in range(0,len(x),H*8):
        frames=x[k:k+8*H]
        y,zi=sg.sosfilt(sos,frames.astype(np.float64),zi=zi,axis=0)
        blocks=y[:len(y)//hz*hz].reshape(-1,hz*2)
        b.extend(np.mean(blocks*blocks,axis=1)*2)
    e=np.convolve(np.array(b),[.25]*4,mode='valid')
    high=e[e>10**((-70+.691)*.1)]
    hot=high[high>np.mean(high)*.1]
    return float(-.691+10*np.log10(np.mean(hot)))

def prep(source):
    x=block(source)
    if not np.isfinite(x).all():raise RuntimeError('Bad stem '+source)
    return x

def limiter(x,ceil=-1.86):
    hop=.001
    peaks=envelope(x,hop,True)
    limit=amp(ceil)
    # 14 ms hold, 3 ms look-ahead with a slower release.
    cap=limit/np.maximum(limit,maximum_filter1d(peaks,15))
    release=gaussian_filter1d(minimum_filter1d(cap,57,origin=21),16)
    groom=gaussian_filter1d(np.minimum(cap,release),2.13)
    control(x,groom,hop)
    return float(db(groom.min())),float(db(np.quantile(groom,.01)))

def blend(prefix,preview=False):
    start=time.time()
    game=prep(prefix+'-game.f32')
    cues=read(prefix+'-cues.json')
    if not preview and cues['missing']:raise ValueError('uncertified scenes')
    score=prep('score.f32');fx=prep('foley.f32')
    x=stem(prefix+'-mix.f32')
    map_t=np.arange(N//480,dtype=np.float64)*.01
    foley_level=tab(map_t,[(0,1.15),(6.5,1.21),(7,1.07),(13,1.063),(14,1.24),(45,1.232),(46,1.47),(56,1.46),(56.6,1.2),(93.94,1.19),(94,1.44),(98.2,1.33),(114.6,1.12),(124.77,1.24),(125.2,1.13),(180,1.02),(182,1.177),(186,1.267),(194.51,1.06),(249.4,1.051),(250,1.174),(276,1.163),(276.6,1.118),(287,1.114),(289,1.17),(299,1.14),(300.8,1),(314,1.052),(315.78,1.11)])
    game_level=tab(map_t,[(0,.954),(6.7,1.24),(16,1.32),(43,1.29),(45,1.11),(56,1.172),(61,1.146),(62,1.095),(78,1.17),(93,1.22),(94,1.41),(100,1.266),(114,1.26),(120,1.356),(124,1.273),(126,.917),(132,.991),(134,1.012),(180,1.049),(186,1.20),(194,.967),(209,1.07),(219,1.011),(239.23,1),(239.6,.796),(249,.801),(250,.929),(276.2,.911),(276.6,.993),(287,.974),(289.5,1.217),(300.6,1.146),(302,.893),(317,.824)])
    fx_profile=envelope(fx)*foley_level
    game_profile=envelope(game)*game_level
    side=np.sqrt(fx_profile**2+game_profile**2)
    detector=gaussian_filter1d(maximum_filter1d(side,9),5.3)
    duck=amp(-np.clip((db(detector)+26)*.184,0,3.64))
    # Allow a little extra space to hear the ticking doors, trophy and first miniature impacts.
    for t,d,q in [(1.49,1.02,.082),(22.64,.58,.153),(31.7,.59,.106),(36.98,.77,.106),(49.5,.671,.133),(93.99,.66,.094),(120.93,.52,.143),(183.57,.63,.081),(288.32,.41,.231),(315.78,.41,.154)]:
        duck*=1-q*np.exp(-((map_t-t)/d)**2)
    x[:]=score
    control(x,duck)
    for k in range(0,N,9*H):
        n=min(9*H,N-k);t=np.arange(k,k+n)/H
        x[k:k+n]+=game[k:k+n]*np.interp(t,map_t,game_level).astype(f)[:,None]
        x[k:k+n]+=fx[k:k+n]*np.interp(t,map_t,foley_level).astype(f)[:,None]
    # High-pass the sum, focus the low octaves in the centre and add modest presence.
    hi=sg.butter(2,29,fs=H,btype='high',output='sos')
    lo=sg.butter(1,118,fs=H,btype='low',output='sos')
    mid=sg.butter(1,[830,4220],fs=H,btype='bandpass',output='sos')
    air=sg.butter(1,5980,fs=H,btype='high',output='sos')
    hi_zi=np.zeros((len(hi),2,2));lo_zi=np.zeros((len(lo),2))
    mid_zi=np.zeros((len(mid),2,2));air_zi=np.zeros((len(air),2,2))
    for k in range(0,N,12*H):
        q=x[k:k+12*H]
        y,hi_zi=sg.sosfilt(hi,q,axis=0,zi=hi_zi)
        delta,lo_zi=sg.sosfilt(lo,(y[:,0]-y[:,1])*.5,zi=lo_zi)
        y[:,0]-=.69*delta;y[:,1]+=.69*delta
        bright,mid_zi=sg.sosfilt(mid,y,axis=0,zi=mid_zi)
        smooth,air_zi=sg.sosfilt(air,y,axis=0,zi=air_zi)
        q[:]=y+.094*bright+.055*smooth
    gate_ends(x,.005,.43)
    initial=lufs(x)
    x*=amp(-14.56-initial)
    limit=limiter(x)
    actual=lufs(x)
    if actual< -14.91:
        x*=amp(min(.61,-14.74-actual));limiter(x)
        actual=lufs(x)
    peak=float(db(np.max(np.abs(x))))
    print(prefix,'LUFS',round(initial,2),'->',round(actual,2),'dBFS peak',round(peak,2),'Limiter max & 99th',limit,flush=True)
    # Triangular dither on the final 16-bit copy only.
    out=Path(('preview-' if preview else '')+('portrait' if prefix=='p' else 'landscape')+'-48k.wav')
    rng=np.random.default_rng(8127)
    pcm=np.empty(x.shape,dtype='<i2')
    for k in range(0,N,12*H):
        a=x[k:k+12*H];noise=rng.random(a.shape,dtype=f)-rng.random(a.shape,dtype=f)
        pcm[k:k+len(a)]=np.round(a*32766+noise).astype('<i2')
    pcm[0]=0;pcm[-1]=0
    wavfile.write(out,H,pcm)
    assert out.stat().st_size==N*4+44
    rate,readback=wavfile.read(out,mmap=True)
    assert readback.shape==(N,2) and rate==48000 and np.array_equal(readback,pcm)
    windows=envelope(x,.2)
    stats=dict(file=str(out),preview=preview,samples=N,seconds=N/H,channels=2,hz=rate,
       captures=len(cues['takes']),events=sum(q['events'] for q in cues['takes']),
       lufs=round(actual,3),peak=round(peak,3),lowest200ms=round(db(windows.min()),2),
       rms=round(db(rms(x)),2),limiter=list(limit),sha256=sha256(out.read_bytes()).hexdigest())
    save(out.stem+'.json',stats)
    print('Saved',stats,'elapsed',round(time.time()-start,2),flush=True)

if __name__=='__main__':
    for v in ('p','w'):
        if v in sys.argv or not {'p','w'}.intersection(sys.argv):blend(v,'--preview' in sys.argv)
