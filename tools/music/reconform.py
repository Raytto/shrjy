"""Rebuild sound after selected re-takes, leaving the sample masters unchanged.

Run with python -s reconform.py --trial to test against the current inputs.
Only --release can publish release/p and release/w. No renderer runs in the
background, and a retained .ok for a requested replacement fails preflight.
"""
from pathlib import Path
import argparse, hashlib, json, os, shutil, sys, time

ROOT=Path(__file__).resolve().parent
FILM=ROOT.parent/'film'
BASE=ROOT/'sample-capture.json'
DEFAULT='1,2,9,10,18,25,27,35,36'
NAME={'p':'portrait-48k','w':'landscape-48k'}
def ensure(test,message):
    if not test: raise RuntimeError(message)
def read(path):
    return json.loads(Path(path).read_text('utf-8-sig'))
def save(path,value):
    path=Path(path)
    scratch=path.with_name(path.name+'.next')
    scratch.write_text(json.dumps(value,indent=2,ensure_ascii=False),'utf8')
    scratch.replace(path)
def digest(path):
    with Path(path).open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()
def mark(value):
    return hashlib.sha256(json.dumps(value,sort_keys=True,ensure_ascii=False).encode('utf8')).hexdigest()
def ids(s):
    q=[int(x) for x in s.split(',') if x.strip()]
    ensure(len(set(q))==len(q) and all(0<=i<38 for i in q),'Invalid replacement schedule')
    return sorted(q)
def report(k):
    cuts=read(FILM/'reel9.json')
    order=read(FILM/'order.json')
    timeline=read(ROOT/'timeline.json')
    ensure(order==[s['id'] for s in timeline] and sorted(order)==list(range(38)),'Cut order changed')
    ensure(len(cuts)==38,'Shot count changed')
    n=0
    out={}
    for entry in timeline:
        i=entry['id']
        name=f'{k}9_{i:02d}'
        scene,index,length=cuts[i][:3]
        ensure([scene,index,length,n]==[entry[t] for t in ('scene','view','frames','firstFrame')],name+' changed the cut clock')
        path=FILM/(name+'-events.json')
        ok=FILM/(name+'.ok')
        header=read(ok); events=read(path)
        ensure([header[j] for j in ('i','scene','idx','length','events')]==[i,scene,index,length,len(events)],name+' stale scene/event count')
        ensure(header['final'][:3]==[i,length-1,scene] and header['final'][-1]==len(events),name+' incomplete capture')
        ensure(all(len(e)>=2 and isinstance(e[0],int) and 0<=e[0]<length and e[1] in ('tone','hiss','sfx','fx','motor') for e in events),name+' unknown/out of range event')
        out[str(i)]={'take':name,'events':len(events),'frames':length,'offset':n,'visual':header['digest'],
                      'eventsSha':digest(path),'game':header['game'],'revision':header['revision'],'source':header['sha']}
        n+=length
    ensure(n==9564,'Unexpected duration')
    return out
def snapshot():
    obj={}
    for k in NAME:
        rows=report(k)
        old=read(ROOT/(k+'-cues.json'))['takes']
        evidence=read(ROOT/(NAME[k]+'-verified.json'))
        ensure(len(old)==38 and evidence['certified_takes']==38 and evidence['sha256']==digest(ROOT/(NAME[k]+'.wav')),'Sample master changed')
        for r in old:
            actual=rows[str(r['id'])]
            ensure(actual['visual']==r['visual'] and actual['eventsSha']==r['sha256'],'Inputs changed before sample snapshot')
        obj[k]=rows
    if BASE.exists():
        ensure(obj==read(BASE),'Refusing to overwrite the earlier sample report')
    else:
        save(BASE,obj)
    print('Sample references certified',mark(obj)[:16],flush=True)
def differences(rows,old):
    return {field:sorted(int(i) for i,row in rows.items() if row[field]!=old[i][field])
            for field in ('visual','eventsSha','source','game')}
def stage_inputs(work,k,rows):
    for name in ['events.py','studio.py','foley.py','timeline.json','score.f32','foley.f32']:
        shutil.copyfile(ROOT/name,work/name)
    shutil.copytree(ROOT/'bank',work/'bank',dirs_exist_ok=True)
    cache=work/'render-cache'
    cache.mkdir(exist_ok=True)
    stamp=hashlib.sha256(b''.join((ROOT/q).read_bytes() for q in ['events.py','studio.py','foley.py','bank/index.json'])).hexdigest()
    ready=0
    for i,row in rows.items():
        raw=(FILM/(row['take']+'-events.json')).read_bytes()
        uid=hashlib.sha256(raw+i.encode()+stamp.encode()).hexdigest()[:22]
        f=ROOT/'render-cache'/(uid+'.f32')
        size=(row['frames']*1600+60000)*8
        if f.is_file() and f.stat().st_size==size:
            shutil.copyfile(f,cache/f.name);ready+=1
    return ready
def camera_accents(k,cuts):
    import studio as st,foley as fx
    import numpy as np
    fx.rng=np.random.default_rng(221413)
    st.rng=np.random.default_rng(221421)
    layer=st.block(k+'-game.f32',mode='r+')
    cues=[]
    def at(i,f,name):
        ensure(0<=f<st.reel[i][2],'New cue outside scene')
        sample=round(st.offset[i]*st.H)+f*1600
        cues.append(dict(id=i,frame=f,sample=sample,cue=name))
        return sample/st.H
    # The new opening shows a parked aircraft. Accent only the camera change.
    fx.jet_wash(layer,at(1,45,'helipad to campus'),.348,.271,1,1.162)
    # Small movements live under the real footfalls and the revolving door.
    fx.jet_wash(layer,at(2,cuts[0],'ramp camera'),.346,.341,-1,1.25)
    # Already in scenes.travel. Preserve the single leftward sweep at f123.
    at(9,123,'exterior driving view (existing sweep)')
    fx.jet_wash(layer,at(10,cuts[1],'roadside cut'),.419,.379,1,1.21)
    car=read(FILM/(k+'9_10-events.json'))
    impacts=[e[0] for e in car if e[1:3]==['sfx','crash'] and e[0]>=cuts[1]-10]
    mode='sfx:crash'
    if not impacts:
        speed=[(e[0],abs(e[4])) for e in car if e[1]=='motor']
        impacts=[b[0] for a,b in zip(speed,speed[1:]) if b[0]>=cuts[1] and a[1]-b[1]>8.5]
        mode='motor deceleration'
    for j,f in enumerate(impacts[:3]):
        t=at(10,f,mode)
        pan=-.25 if j%2==0 else .29
        gain=1 if j==0 else .701
        fx.punch(layer,t,.589*gain,pan,89)
        st.play(layer,t+.004,'steel',0,.328*gain,.482,pan,.182,.874)
        st.play(layer,t+.119,'ravel',0,.271*gain,.437,-pan,.089,1.424)
        if j==0:fx.shards(layer,t+.064,.31,.742,6)
    fx.jet_wash(layer,at(25,cuts[2],'shoulder camera'),.31,.352,1,.926)
    fx.jet_wash(layer,at(27,43,'pickup view'),.284,.243,-1,1.242)
    # The old selection flourish straddles the next shot. Remove only its
    # exact samples from this staged copy, preserving the next alarm and
    # using the new in-game chime as the sole pickup sound.
    old=st.block('foley.f32',mode='r+')
    fx.flare(old,208.698,-.611,66,.082,5)
    ensure(st.rms(old[st.smp(208.698):st.smp(209.225)])<1e-6,'Selection flourish did not null')
    old.flush()
    pickups=read(FILM/(k+'9_27-events.json'))
    for e in pickups:
        if e[1:3]==['sfx','chime']:
            cue=at(27,e[0],'in-game pickup chime')
            if e[0]==68:
                # Keep the four-note native pickup in front of the score.
                # Work only on these staged tracks, with no extra click or tune.
                t0=st.smp(cue-.065)
                t1=st.smp(cue+.814)
                phase=np.arange(t1-t0,dtype=np.float64)/st.H-.065
                shape=np.interp(phase,[-.065,0,.457,.814],[0,1,1,0])
                shape=(shape*shape*(3-2*shape)).astype(np.float32)[:,None]
                layer[t0:t1]*=1+.885*shape
                score=st.block('score.f32',mode='r+')
                score[t0:t1]*=1-.182*shape
                score.flush()
    # Two short camera changes inside the new city flight.
    # Let any nearby engine impact remain in front of the wind change.
    jet=read(FILM/(k+'9_33-events.json'))
    for frame,pan in [(94,1),(212,-1)]:
        nearby=sum(e[1]=='sfx' and abs(e[0]-frame)<=8 for e in jet)
        accent=.355/(1+.34*nearby)
        fx.jet_wash(layer,at(33,frame,'flight camera'),.374,accent,pan,.829 if pan==1 else .976)
    fx.jet_wash(layer,at(35,cuts[3],'dragon skyline cut'),.716,.658,-1,.757)
    # Flare, wingbeats and fire remain in the original fixed cues (f55, f208).
    layer.flush()
    return cues
def mix(k,payload,release,baseline):
    os.chdir(ROOT)
    import studio,events,master,validate
    studio.film=events.film=validate.film=FILM
    titles=read(FILM/'reel9.json')
    for row in studio.timeline:
        row['title'],row['label']=titles[row['id']][3:5]
    rows=payload['captures']
    fingerprint=mark(payload)
    key='release' if release else 'trial'
    target=ROOT/key/k
    target.mkdir(parents=True,exist_ok=True)
    tag=NAME[k]
    ready=target/'ready.json'
    if ready.is_file():
        old=read(ready)
        if old.get('inputHash')==fingerprint and all((target/p).is_file() and digest(target/p)==h for p,h in old['files'].items()):
            print(k,'Reusing matching verified render',old['wavSha256'][:15],flush=True)
            return
    work=ROOT/'work-mix'/(key+'-'+k+'-'+fingerprint[:16])
    work.mkdir(parents=True,exist_ok=True)
    start=time.monotonic()
    reused=stage_inputs(work,k,rows)
    elapsed=lambda:round(time.monotonic()-start,2)
    os.chdir(work)
    try:
        events.produce(k,True)
        cues=camera_accents(k,payload['cuts'])
        print(k,'Clock certified,',reused,'cached shots,',cues,'elapsed',elapsed(),flush=True)
        master.blend(k)
        old_args=sys.argv
        try:
            sys.argv=['validate.py','--aac']
            validate.validate(k)
        finally:
            sys.argv=old_args
        ver=read(tag+'-verified.json')
        compiled=read(k+'-cues.json')
        for row in compiled['takes']:
            src=rows[str(row['id'])]
            ensure(row['visual']==src['visual'] and row['sha256']==src['eventsSha'],'Changed footage while rendering '+row['take'])
        ensure(rows==report(k),'Re-take arrived during render. Re-run against new certificates')
        save('inputs.json',payload)
        files=[tag+'.wav',tag+'.json',tag+'-verified.json',k+'-cues.json','cut_titles.json','inputs.json']
        checks={f:digest(f) for f in files}
        ensure(checks[tag+'.wav']==ver['sha256'],'Readback failed')
        info=dict(inputHash=fingerprint,version=k,mode=key,changed=differences(rows,baseline[k]),
                  cachedShots=reused,addedCues=cues,seconds=318.8,samples=15302400,
                  capturedEvents=ver['captured_events'],wavSha256=ver['sha256'],wav=ver['wav_levels'],aac=ver['aac_levels'],
                  files=checks,elapsed=elapsed())
        for f in files:
            tmp=target/(f+'.next')
            shutil.copyfile(f,tmp)
            ensure(digest(tmp)==checks[f],f+' staging mismatch')
            tmp.replace(target/f)
        save(ready,info)
        print(k,key,'ready',ver['sha256'][:18],ver['wav_levels'],ver['aac_levels'],elapsed(),'seconds',flush=True)
    finally:
        os.chdir(ROOT)
def main():
    global FILM
    before=Path.cwd()
    os.chdir(ROOT)
    cli=argparse.ArgumentParser()
    stage=cli.add_mutually_exclusive_group()
    stage.add_argument('--record-baseline',action='store_true')
    stage.add_argument('--trial',action='store_true')
    stage.add_argument('--release',action='store_true')
    cli.add_argument('--film',type=Path,help='Input re-take folder; defaults to film/release for --release')
    cli.add_argument('--version',choices=['p','w','both'],default='both')
    cli.add_argument('--required',default=DEFAULT)
    cli.add_argument('--cuts',default='66,150,100,180',help='camera frames in scenes 2,10,25,35')
    args=cli.parse_args()
    if args.film is not None:FILM=(before/args.film).resolve(strict=True)
    elif args.release:FILM=FILM/'release'
    if args.record_baseline:
        snapshot(); return
    baseline=read(BASE)
    required=ids(args.required)
    cuts=[int(x) for x in args.cuts.split(',')]
    ensure(len(cuts)==4,'Expected four camera frames')
    jobs={}
    for k in ('pw' if args.version=='both' else args.version):
        rows=report(k)
        delta=differences(rows,baseline[k])
        received=set(delta['visual'])|set(delta['source'])|set(delta['game'])
        waiting=sorted(set(required)-received)
        print(k,'draft differences',delta,'awaiting',waiting,flush=True)
        if args.release:
            ensure(bool(required) and not waiting,'Awaiting certified replacement shots '+str(waiting))
            pickup=read(FILM/(k+'9_27-events.json'))
            # On the final capture the item is collected seven frames sooner
            # than in the scout. The original in-game chord is retained.
            ensure([e[0] for e in pickup if e[1:3]==['sfx','chime']]==[68],k+' expected a native pickup at frame 68')
            ensure({394,494,591,787}<={e[2] for e in pickup if e[:2]==[68,'tone']},k+' pickup chord missing from event capture')
            ensure(not any(e[0]==126 and e[1:3] in (['sfx','click'],['sfx','chime']) for e in pickup),
                   k+' old selection prompt still audible at frame 126')
        jobs[k]=rows
    if not args.release and not args.trial:return
    hashes={p:digest(ROOT/p) for p in ('reconform.py','master.py','studio.py','events.py','foley.py','validate.py',
                                   'score.f32','foley.f32','timeline.json','bank/index.json')}
    for k,rows in jobs.items():
        mix(k,dict(captures=rows,assets=hashes,cuts=cuts,titles=digest(FILM/'reel9.json')),args.release,baseline)
if __name__=='__main__':main()
