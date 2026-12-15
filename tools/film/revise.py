"""Rebuild selected takes against a previous verified capture, preserving its source files."""
from __future__ import annotations
import argparse, json, os, shutil, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path as P
from encode import sha, read, put, verify

KIT=P(__file__).resolve().parent
TAKES=[35,10,2,25,18,27,9,1,36,15,16,32,33]
STAMP={3,4,6,20,21,22,23}
# Similar target size to the sample, with more room for fast camera motion.
RATE={1:4280,2:3930,3:2920,4:2920,6:2950,9:4820,10:5000,15:5750,16:4290,18:4140,
      20:5330,21:5330,22:5330,23:5330,25:4590,27:2720,32:4220,33:5560,35:6730,36:4710}
NAME={'p':'portrait','w':'landscape'}
WIDTH={'p':1080,'w':1920}
HEIGHT={'p':1920,'w':1080}
CHANNELS='pw'

def require(ok,why):
    if not ok:raise ValueError(why)

def packets(file):
    raw=subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','packet=pts,dts,duration,flags','-of','json',str(file)],timeout=50)
    return json.loads(raw)['packets']

def verify_frames(file,rows):
    data=packets(file);i=0
    for head in rows:
        j=i+head['length'];segment=data[i:j]
        require(len(segment)==j-i and 'K' in segment[0]['flags'] and segment[0]['pts']==i*1000, f'{file.name} boundary {i}')
        require(sorted(v['pts'] for v in segment)==list(range(i*1000,j*1000,1000)),f'{file.name} PTS {i}')
        require(all(v['duration']==1000 for v in segment),f'{file.name} frame length')
        i=j
    require(i==len(data),f'{file.name} frame count')

def batch_key(i):
    if i in TAKES:return 'new',i
    if i in STAMP:return 'badge',3 if i in (3,4) else 6 if i==6 else 20
    return 'keep',0

def make_groups(order):
    groups=[]
    for i in order:
        if not groups or batch_key(groups[-1][0])!=batch_key(i):groups.append([])
        groups[-1].append(i)
    return groups

def run(cmd,cwd,log,timeout=580):
    with P(log).open('w',encoding='utf-8') as f:
        cp=subprocess.run([str(i) for i in cmd],cwd=cwd,stdin=subprocess.DEVNULL,stdout=f,stderr=subprocess.STDOUT,timeout=timeout)
    if cp.returncode:raise RuntimeError(f'{cp.returncode} in {P(log).name}')

def materials(sample):
    order=read(sample/'order.json')
    table=read(sample/'reel9.json')
    require(order==read(KIT/'order.json') and table==read(KIT/'reel9.json'),'different edit or timeline')
    records={}
    for side in CHANNELS:
        index=read(sample/(NAME[side]+'.verification.json'))
        video=sample/(NAME[side]+'.mp4')
        require(index['frames']==9564 and index['fps']==30 and sha(video)==index['video']['sha256'],'invalid source video')
        rows=index['shots']
        require([q['i'] for q in rows]==order,'source shot order')
        verify_frames(video,rows)
        offset=0
        for r in rows:
            require(r['offset']==offset and r['length']==table[r['i']][2],'inconsistent frame offsets')
            offset+=r['length'];n=r['path'];require(n==side+'9_'+str(r['i']).zfill(2),'invalid receipt')
            require(sha(sample/(n+'-events.json'))==r['eventsSha'],'event digest '+n)
            manifest=read(sample/(n+'.ok'))
            require(all(manifest[x]==r[x] for x in ('digest','sha','game','events','length')), 'receipt changed '+n)
            if r['i'] in STAMP:require((sample/n/'0000.jpg').is_file(),'missing original logo footage')
        records[side]={r['i']:r for r in rows}
    return order,table,records

class Production:
    def __init__(self,opt):
        self.opt=opt;self.start=time.monotonic()
        self.sample=opt.sample.resolve();self.out=opt.out.resolve();self.game=opt.game.resolve()
        self.sections=self.out/'sections'
        require(self.sample!=self.out and self.game.is_file(),'provide a fresh destination and a built game')
        self.order,self.table,self.records=materials(self.sample)
        self.groups=make_groups(self.order)
        self.ver=sha(self.game)
        self.log('sample verified',len(self.order),sum(r[2] for r in self.table),'frames',len(self.groups),'groups')
        require(sum(self.groups,[])==self.order,'group order')
        self.identity={'game':self.ver,'sample':[sha(self.sample/(NAME[s]+'.mp4'))for s in CHANNELS],
            'sources':{f.name:sha(f) for f in KIT.iterdir() if f.suffix in ('.js','.cjs','.json','.py')},
            'takes':TAKES,'badge':sorted(STAMP),'timing':self.order}
        self.tags={s:'shoot'+s+self.ver[:8] for s in CHANNELS}
        self.badge=self.out/(self.tags['w']+'-stamp.png')
    def log(self,*args):
        print(f'{time.monotonic()-self.start:6.1f}s',*args,flush=True)
    def prepare(self):
        self.out.mkdir(parents=True,exist_ok=True)
        pin=self.out/'edit.json'
        if pin.exists():require(read(pin)==self.identity,'different production in this folder')
        else:
            require(not any(self.out.iterdir()),'output directory is not empty')
            put(pin,self.identity)
        self.sections.mkdir(exist_ok=True)
        host=self.opt.host.resolve()
        require(host.is_file(),'previewHost.exe not found')
        os.environ['FILM_HOST']=str(host)
        for n in ('order.json','reel9.json','chapters.json','p-meta.txt','w-meta.txt'):
            shutil.copyfile(self.sample/n,self.out/n)
        for side in CHANNELS:
            for i,r in self.records[side].items():
                if i in TAKES:continue
                for suffix in ('-events.json','.ok'):
                    n=r['path']+suffix;shutil.copyfile(self.sample/n,self.out/n)
            tag=self.tags[side]
            run(['node',KIT/'film.cjs',tag,side,self.game]+(['--stamp'] if side=='w' else []),
                self.out,self.out/(tag+'-build.log'),190)
        require(self.badge.is_file() and self.badge.stat().st_size>100,'game mark unavailable')
        self.log('compiled both orientations and extracted game mark')
    def capture(self,side):
        tag=self.tags[side]
        for i in TAKES:
            token=side+'9_'+str(i).zfill(2)
            run(['node',tag+'.cjs','P' if side=='p' else 'W',i,self.opt.delay],self.out,self.out/(token+'-capture.log'),610)
            r=read(self.out/(token+'.ok'))
            require(r['game']==self.ver and r['sha']==sha(self.out/(tag+'.html')) and r['length']==self.table[i][2],token+' origin')
            require(i==27 or r['dup']<3,token+' repeated active frames')
            log=(self.out/(token+'.log')).read_text('utf-8')
            final=r['final']
            if i==2:require('[0,"pov",1]' in log and '[66,"pov",0]' in log and '"walk"' in log,token+' walking camera')
            if i==10:
                detail=next((json.loads(l) for l in log.splitlines() if l.lstrip().startswith('{') and '"hull"' in l and '"peak"' in l),None)
                require(detail and detail['live'] and detail['peak']>90 and detail['hull']<.999,token+' impact')
            if i in (32,33):
                report=next((json.loads(l) for l in log.splitlines() if l.lstrip().startswith('{') and '"air9"' in l),None)
                require(report and report['gl']==0 and report['shots']>0 and report['damage']>0
                    and report['hull']>0 and report['rig']==i-30,token+' air support')
            if i==18:require(final[4]>=4 and final[6]>0,token+' facade')
            if i==25:require('[100,"switch",1' in log and final[5]>0,token+' challenge')
            if i==27:require('"picked"' in log,token+' upgrade')
            if i==35:
                require('"mount"' in log and '[180,"avenue"' in log and '[336,"field"' in log and final[7]>0,token+' staged flight')
            self.log('captured',token,r['events'],'events',r['dup'],'still frames')
    def ready(self):
        report={}
        for side in CHANNELS:
            rows=[]
            for i in self.order:
                name=side+'9_'+str(i).zfill(2)
                r=read(self.out/(name+'.ok'))
                events=self.out/(name+'-events.json')
                require(r['i']==i and r['length']==self.table[i][2] and len(read(events))==r['events'],name+' event count')
                rows.append({'i':i,'digest':r['digest'],'frames':r['length'],'events':sha(events)})
            report[side]=rows
        put(self.out/'events-ready.json',report)
        self.log('events ready',len(report['p'])+len(report['w']))
    def sec(self,s,g):return self.sections/(s+'-'+str(g[0]).zfill(2)+'.mp4')
    def conform(self,side,g):
        kind,first=batch_key(g[0]);target=self.sec(side,g)
        manifest=target.with_suffix('.verification.json')
        base=self.out if kind=='new' else self.sample
        rows=[read(base/(side+'9_'+str(i).zfill(2)+'.ok')) for i in g]
        if target.exists() and manifest.exists():
            m=read(manifest)
            if [q['digest']for q in m['shots']]==[q['digest']for q in rows] and m['video']['sha256']==sha(target):
                self.log('verified existing',target.name);return
        if kind=='keep':
            rows=[self.records[side][i] for i in g]
            start=rows[0]['offset'];count=sum(r['length']for r in rows)
            run(['ffmpeg','-hide_banner','-v','error','-nostdin','-y','-ss',str(start/30),'-i',self.sample/(NAME[side]+'.mp4'),
                 '-map','0:v:0','-c:v','copy','-frames:v',count,'-video_track_timescale','30000','-movflags','+faststart',target],self.out,target.with_suffix('.log'),90)
            verify_frames(target,rows)
            put(manifest,{'shots':rows,'frames':count,'video':{'sha256':sha(target)},'from':'original'})
        else:
            args=[sys.executable,'-B','-X','utf8',KIT/'encode.py',side,target,'--threads',self.opt.threads,'--preset',self.opt.preset,
                  '--scenes',','.join(map(str,g)),'--bitrate',RATE[first]]
            if kind=='badge':args+=['--badge',self.badge]
            run(args,base,target.with_suffix('.log'),780)
            detail=read(manifest)
            verify_frames(target,detail['shots'])
            if kind=='badge':require(detail['badge']==sha(self.badge),'stale mark')
        self.log(kind,side,g,target.stat().st_size)
    def assemble(self,side):
        target=self.out/(NAME[side]+'.mp4');index=target.with_suffix('.verification.json')
        rows=[];offset=0;parts=['ffconcat version 1.0']
        for g in self.groups:
            p=self.sec(side,g);info=read(p.with_suffix('.verification.json'))
            require(sha(p)==info['video']['sha256'] and [r['i']for r in info['shots']]==g,'invalid group '+str(g))
            parts+=["file 'sections/"+p.name+"'",f"duration {info['frames']/30}"]
            for r in info['shots']:
                q=read(self.out/(r['path']+'.ok'))
                require(q['digest']==r['digest'] and sha(self.out/(r['path']+'-events.json'))==r['eventsSha'],'source receipt '+r['path'])
                rows.append({**r,'offset':offset,'edit':batch_key(r['i'])[0]});offset+=r['length']
        require(offset==9564 and [r['i']for r in rows]==self.order,'bad cut')
        listing=self.out/(side+'-cut.ffconcat');listing.write_text('\n'.join(parts)+'\n',encoding='utf-8')
        run(['ffmpeg','-hide_banner','-loglevel','error','-xerror','-nostdin','-y','-f','concat','-safe',0,'-i',listing,'-map','0:v:0',
             '-c:v','copy','-video_track_timescale',30000,'-movflags','+faststart','-metadata','title=守护软件园',target],self.out,target.with_suffix('.log'),210)
        verify_frames(target,rows)
        doc=verify(target,offset,WIDTH[side],HEIGHT[side])
        put(index,{'frames':offset,'uniformPts':True,'fps':30,'video':doc,'shots':rows})
        self.log('finished',target.name,doc['sha256'],target.stat().st_size)
    def run(self):
        self.prepare()
        with ThreadPoolExecutor(max_workers=2) as pool:
            cap={s:pool.submit(self.capture,s) for s in CHANNELS}
            declared=False
            def notice():
                nonlocal declared
                if declared:return
                for f in cap.values():
                    if f.done():f.result()
                if all(f.done() for f in cap.values()):
                    self.ready();declared=True
            for kind in ('keep','badge'):
                for g in self.groups:
                    if batch_key(g[0])[0]!=kind:continue
                    for side in CHANNELS:
                        self.conform(side,g);notice()
            for f in cap.values():f.result()
            notice()
            for i in TAKES:
                for side in CHANNELS:self.conform(side,[i])
            for f in [pool.submit(self.assemble,s) for s in CHANNELS]:f.result()
        self.log('all frame times verified')

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('mode',choices=['inspect','produce'])
    cli.add_argument('game',type=P)
    cli.add_argument('--sample',type=P,default=P.cwd())
    cli.add_argument('--out',type=P,default=P('release'))
    cli.add_argument('--host',type=P,default=P('previewHost.exe'))
    cli.add_argument('--threads',type=int,default=9)
    cli.add_argument('--delay',type=int,default=24)
    cli.add_argument('--preset',default='fast',choices=['medium','fast','veryfast'])
    options=cli.parse_args()
    production=Production(options)
    if options.mode=='produce':production.run()
    else:print('read-only inspection; no footage rendered')
