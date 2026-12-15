from pathlib import Path as P
import argparse, sys, subprocess, json
from encode import read, put, sha, verify
plan=read('chapters.json')
table=read('reel9.json')
order=read('order.json')
if [n for ids,b in plan.values() for n in ids]!=order:raise ValueError("chapter order mismatch")
folder=P('chapters');folder.mkdir(exist_ok=True)
def target(side,chapter):
    return folder/(side+"-"+chapter+".mp4")
def valid(side,k):
    p=target(side,k)
    if not p.is_file() or not p.with_suffix('.verification.json').is_file():return False
    m=read(p.with_suffix('.verification.json'))
    if [i["i"] for i in m["shots"]]!=plan[k][0]:return False
    if m['video']['sha256']!=sha(p):return False
    for row in m["shots"]:
        check=read(row['path']+'.ok')
        if any(check.get(t)!=row[t] for t in ('digest','sha','game','length')):return False
        if sha(row["path"]+"-events.json")!=row["eventsSha"]:return False
    return True
def prepare(side,k,threads):
    if valid(side,k):print('verified',side,k,flush=True);return
    ids,b=plan[k]
    for i in ids:
        name=side+'9_'+str(i).zfill(2)
        if not P(name+'.ok').is_file():raise ValueError('not yet captured: '+name)
    print('encoding',side,k,'at',b,flush=True)
    with target(side,k).with_suffix('.log').open('w',encoding='utf-8') as log:
        subprocess.run([sys.executable,'-X','utf8','encode.py',side,str(target(side,k)),'--bitrate',str(b),
              '--threads',str(threads),'--scenes',','.join(map(str,ids))],stdout=log,stderr=log,check=True,timeout=2100)
    if not valid(side,k):raise ValueError("chapter failed readback")
    print('readback',side,k,target(side,k).stat().st_size,flush=True)
def join(side):
    labels=['天龙预警','天府软件园 D4','夜游天府大道','四座地标','第一波挑战','巨兽来袭','空中支援','烬羽决战','骑龙巡城','都江堰']
    meta=[';FFMETADATA1','title=守护软件园','artist=Park Guardians']
    parts=['ffconcat version 1.0']
    frames=0;allshots=[]
    for label,k in zip(labels,plan):
        if not valid(side,k):raise ValueError("invalid segment "+k)
        p=target(side,k);m=read(p.with_suffix('.verification.json'));n=m["frames"]
        parts+=["file '"+p.as_posix()+"'",'duration '+str(n/30)]
        meta+=['[CHAPTER]','TIMEBASE=1/30','START='+str(frames),'END='+str(frames+n),'title='+label]
        for item in m["shots"]:
            item['offset']+=frames;allshots.append(item)
        frames+=n
    if frames!=sum(row[2] for row in table):raise ValueError("wrong length")
    P(side+'-cut.ffconcat').write_text('\n'.join(parts)+'\n','utf8')
    P(side+'-meta.txt').write_text('\n'.join(meta)+'\n','utf8')
    out=P('portrait.mp4' if side=='p' else 'landscape.mp4')
    subprocess.run(['ffmpeg','-v','error','-xerror','-y','-f','concat','-safe','0','-i',side+'-cut.ffconcat','-map','0:v:0',
                 '-c:v','copy','-video_track_timescale','30000','-movflags','+faststart','-metadata','title=守护软件园',str(out)],timeout=180,check=True)
    w,h=((1080,1920) if side=='p' else (1920,1080))
    verified=verify(out,frames,w,h)
    pts=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','packet=pts,duration','-of','json',str(out)]))
    records=sorted((int(i['pts']),int(i['duration'])) for i in pts['packets'])
    if records!=[(i*1000,1000) for i in range(frames)]:raise ValueError("Non-uniform frame timing")
    put(out.with_suffix('.verification.json'),{'frames':frames,'fps':30,'uniformPts':True,'video':verified,'shots':allshots})
    print(out,verified['sha256'],out.stat().st_size,flush=True)
if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('sides',choices=['p','w','pw','wp'])
    cli.add_argument('chapters',help='Comma-separated chapter keys, or all')
    cli.add_argument('--join',action='store_true')
    cli.add_argument('--threads',type=int,default=7)
    settings=cli.parse_args()
    keys=list(plan) if settings.chapters=='all' else settings.chapters.split(',')
    for chapter in keys:
        for side in settings.sides:prepare(side,chapter,settings.threads)
    if settings.join:
        for side in settings.sides:join(side)
