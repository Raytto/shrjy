"""Validate source matching, PCM, decoded AAC, loudness, channel energy and delivery duration."""
from studio import *
from hashlib import sha256
import subprocess,re,wave as waveio

def digest(p):
    h=sha256()
    with p.open('rb') as infile:
        while piece:=infile.read(1<<20):h.update(piece)
    return h.hexdigest()

def run(args):
    q=subprocess.run(args,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,encoding='utf-8',errors='replace',timeout=180)
    if q.returncode:raise ValueError(q.stdout[-1200:])
    return q.stdout

def loudness(file):
    out=run(['ffmpeg','-hide_banner','-nostats','-i',str(file),'-map','0:a:0','-filter:a','ebur128=peak=true:framelog=verbose','-f','null','-'])
    I=float(re.findall(r'\bI:\s*([-.0-9]+) LUFS',out)[-1])
    L=float(re.findall(r'\bLRA:\s*([-.0-9]+) LU',out)[-1])
    P=float(re.findall(r'\bPeak:\s*([-.0-9]+) dBFS',out)[-1])
    assert -15.35<=I<=-13.96 and P<-.32 and 1.55<L<9.8,(I,L,P)
    return dict(lufs=I,lra=L,peak_dBTP=P)

def stream(path):
    out=run(['ffprobe','-hide_banner','-loglevel','error','-select_streams','a:0','-show_entries','stream=codec_name,sample_rate,channels,channel_layout,duration_ts,duration,time_base','-of','json',str(path)])
    y=json.loads(out)['streams'][0]
    assert int(y['sample_rate'])==H and y['channels']==2
    assert abs(float(y['duration'])-duration)<1/H and y['duration_ts']==N
    return y

def validate(prefix,preview=False):
    stemname=('preview-' if preview else '')+('portrait' if prefix=='p' else 'landscape')+'-48k'
    name=Path(stemname+'.wav')
    metadata=read(stemname+'.json')
    cues=read(prefix+'-cues.json')
    assert preview==metadata['preview']
    assert metadata['samples']==N and metadata['sha256']==digest(name)
    keys=('id','scene','view','firstFrame','frames','at','seconds')
    clock=lambda arr:[[v[k] for k in keys] for v in arr]
    assert clock(read('timeline.json'))==clock(timeline),'the edit changed, rebuild audio'
    # Latest display copy is informational and can change independently of the cut.
    save('cut_titles.json',timeline)
    assert preview or (not cues['missing'] and [r['id'] for r in cues['takes']]==order)
    for q in cues['takes']:
        root=film/q['take'];done=read(root.with_suffix('.ok'))
        assert q['visual']==done['digest'] and q['frames']==done['length'],q['take']
        assert q['sha256']==digest(film/(q['take']+'-events.json')),q['take']
        assert q['events']==done['events']
    rate,data=wavfile.read(name,mmap=True)
    assert data.dtype==np.dtype('int16') and rate==H and data.shape==(N,2)
    assert np.abs(data.astype(np.int32)).max()<32000
    profile=[]
    for s in timeline:
        begin=s['firstFrame']*H//FPS
        end=(s['firstFrame']+s['frames'])*H//FPS
        pcm=data[begin:end].astype(f)*(1/32768.)
        l,r=pcm[:,0],pcm[:,1]
        rho=(l*r).mean()/(rms(l)*rms(r))
        level=db(rms(pcm))
        pan=db(rms(l)/rms(r))
        lower=db(envelope(pcm,.25).min())
        assert abs(pan)<3.5 and .13<rho<.99999 and -26<level< -10.5 and lower> -53,(s['id'],pan,rho,level,lower)
        profile.append(dict(id=s['id'],rms=round(level,2),deltaLR=round(pan,2),rho=round(float(rho),4),quietest250ms=round(lower,2)))
    evidence={'wav':stream(name),'wav_levels':loudness(name),'sha256':metadata['sha256'],'captured_events':metadata['events'],'certified_takes':metadata['captures'],'per_scene':profile}
    if '--aac' in sys.argv:
        check=Path(stemname+'-encode-test.m4a')
        run(['ffmpeg','-y','-hide_banner','-loglevel','error','-i',str(name),'-c:a','aac','-b:a','256k','-ar',str(H),'-movflags','+faststart',str(check)])
        evidence['aac']=stream(check)
        evidence['aac_levels']=loudness(check)
    save(stemname+'-verified.json',evidence)
    print(stemname, {k:v for k,v in evidence.items() if k not in ['per_scene','wav','aac']},flush=True)
if __name__=='__main__':
    for v in ('p','w'):
        if v in sys.argv or not {'p','w'}.intersection(sys.argv):validate(v,'--preview' in sys.argv)
