"""Deterministic offline renderer for the 'Park Guardians' trailer.
Run from the music/ folder, next to film/{reel9.json,order.json}.
"""
from __future__ import annotations
from pathlib import Path
from functools import lru_cache
import os
for key in ('OPENBLAS_NUM_THREADS','MKL_NUM_THREADS','OMP_NUM_THREADS','NUMEXPR_NUM_THREADS'):
    os.environ[key]='1'
import numpy as np
from scipy import signal as sg
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d, gaussian_filter1d
import json,sys,time,math
H=48000
FPS=30
f=np.float32
PI=np.pi
TWO=PI*2
rng=np.random.default_rng(111073)
def read(path):return json.loads(Path(path).read_text('utf-8-sig'))
def save(path,obj):Path(path).write_text(json.dumps(obj,ensure_ascii=False,indent=2),encoding='utf8')
def smp(t):return int(round(t*H))
film=Path('../film')
reel=read(film/'reel9.json'); order=read(film/'order.json')
duration=sum(r[2] for r in reel)/FPS
assert len(set(order))==len(order)==len(reel)==38 and abs(duration-318.8)<1e-5
N=smp(duration)
timeline=[]; offset={}
k=0
for n in order:
    t=reel[n]
    timeline.append(dict(id=n,scene=t[0],view=t[1],title=t[3],label=t[4],firstFrame=k,frames=t[2],at=k/FPS,seconds=t[2]/FPS))
    offset[n]=k/FPS
    k+=t[2]
del k,n,t
library=read('bank/index.json')
voices=library['bank']
def amp(db):return 10**(db*.05)
def db(v):return 20*np.log10(np.maximum(1.e-8,v))
def midi(m):return 440*2**((m-69)/12)
def rms(x):return float(np.sqrt(np.mean(x*x,dtype=np.float64)+1.e-14))
def norm(x):return (x/(rms(x)+1.e-8)).astype(f)
def clip(x):return np.clip(x,0.,1.)
def smooth(x):
    x=clip(x)
    return x*x*(3.-2*x)
def clock(d):return np.arange(smp(d),dtype=np.float64)/H
def glide(t,f0,f1):
    if abs(f1-f0)<.001:return f0*t
    k=np.log(f1/f0)/max(.00001,t[-1])
    return f0*np.expm1(k*t)/k
def wave(p):return np.sin(TWO*p)
def sin(t,hz):return np.sin(t*TWO*hz)
def env(t,a=.003,r=.05,dec=0):
    return clip(t/max(a,.00005))*clip((t[-1]-t)/max(.00005,r))*np.exp(-t*dec)
def filt(x,h,typ='low',order=2):
    return sg.sosfilt(sg.butter(order,h,typ,fs=H,output='sos').astype(f),x.astype(f,copy=False),axis=0).astype(f,copy=False)
def air(t,lo,hi,order=2,source=None):
    return norm(filt((source or rng).standard_normal(len(t),dtype=f),[lo,hi],'bandpass',order))
def tab(t,points):
    return np.interp(t,*zip(*points)).astype(f)
def womp(t,peak,w=.18):
    return np.exp(-((t-peak)/w)**2)
def mono(t):return np.zeros(smp(t),dtype=f)
def stereo(t):return np.zeros((smp(t),2),dtype=f)
def block(path,mode='r',length=N):
    return np.memmap(path,mode=mode,shape=(length,2),dtype=f)
def stem(path):
    return block(path,'w+')
def put(dst,at,x,g=1.,pan=0):
    """Place mono or stereo at an exact sample, preserving channel differences."""
    idx=smp(at);l=max(0,-idx);r=min(len(x),len(dst)-idx)
    if r<=l:return
    src=x[l:r].astype(f,copy=False)
    out=dst[idx+l:idx+r]
    if len(out.shape)==1:out+=src*g;return
    if len(src.shape)==2:
        out+=src*g
        return
    if np.isscalar(pan):
        a=(1+min(1,max(-1,pan)))*PI*.25
        out[:,0]+=src*(g*math.cos(a))
        out[:,1]+=src*(g*math.sin(a))
    else:
        a=(1+pan[l:r])*(PI*.25)
        out[:,0]+=src*(g*np.cos(a))
        out[:,1]+=src*(g*np.sin(a))
@lru_cache(maxsize=72)
def raw(k):
    a=np.fromfile('bank/'+k+'.f32',dtype='<f4')
    assert voices[k]['size']==len(a)
    return sg.resample_poly(a,2,1,window=('kaiser',7.5)).astype(f)
@lru_cache(maxsize=132)
def pitch(k,speed):
    x=raw(k)
    if abs(speed-1)<.00001:return x
    if speed>1.75:x=filt(x,min(16800,22500/speed),'low',4)
    return np.interp(np.arange(0,len(x)-1,speed),np.arange(len(x)),x).astype(f)
def play(dst,at,k,m=None,v=.1,d=40,pan=0,fade=.07,speed=1):
    p=2**((m-voices[k]['key'])/12) if m else 1
    x=pitch(k,round(p*speed,5)); a=smp(d);b=smp(d+fade)
    if a<len(x):
        x=x[:b].copy()
        x[a:]*=np.linspace(1,0,len(x)-a,dtype=f)
    put(dst,at,x,v,pan)
def wet(x,vol=.125,size=1.23,damp=5890,hp=155,seed=459):
    """Decorrelated stereo early reflections and diffuse late tail."""
    if not vol:return
    g=np.random.default_rng(seed)
    y=filt(x,hp,'high')
    for c in [0,1]:
        t=clock(size)
        ir=g.standard_normal(len(t),dtype=f)*np.exp(-6*t/size)*smooth((t-.026)/.021)
        ir/=np.linalg.norm(ir)
        for n,a in [(.0193,.27),(.0357,.28),(.04549,.16),(.0872,.31),(.113,.18),(.142,.12)]:
            ir[smp(n+g.uniform(-.006,.006))]+=a
        ir=filt(ir,damp)
        x[:,c]+=sg.oaconvolve(y[:,c]*.67+y[:,1-c]*.33,ir,mode='full')[:len(x)]*vol
def gate_ends(x,a=.005,r=.09):
    for n,side in [(smp(a),x),(smp(r),x[::-1])]:
        n=min(len(side),n)
        if n:
            curve=smooth(np.linspace(0,1,n,dtype=f))
            side[:n]*=curve if len(x.shape)==1 else curve[:,None]
def saw(p):
    """Phase continuous band-limited saw with a small polynomial near wraps."""
    phase=p%1.0
    t=np.maximum(1.e-6,np.diff(p,prepend=p[0]))
    up=clip(phase/t);down=clip((1-phase)/t)
    return 2*phase-1+(1-up)**2-(1-down)**2
def report(name,x):
    print(name,'seconds',round(len(x)/H,2),'RMS',round(db(rms(x)),2),'peak',round(db(float(np.max(np.abs(x)))),2))
def envelope(x,period=.01,peak=False):
    n=max(1,smp(period))
    z=x[:len(x)//n*n].reshape(len(x)//n,-1)
    if peak:return np.abs(z).max(axis=1)
    return np.sqrt(np.mean(z*z,axis=1)+1.e-14)
def control(x,y,hop=.01):
    n=max(1,smp(hop))
    it=np.arange(len(y))*n+n//2
    for k in range(0,len(x),12*H):
        target=x[k:k+12*H]
        v=np.interp(np.arange(k,k+len(target)),it,y).astype(f)
        target*=v if len(x.shape)==1 else v[:,None]
def inspect_audio(path,points,seclen=8):
    src=block(path)
    out=np.concatenate([src[smp(k):smp(k+seclen)] for k in points],axis=0)
    wavfile.write("test.wav",H,(np.tanh(out*1.34)*32760).astype('<i2'))
