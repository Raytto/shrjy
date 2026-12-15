"""Encode the WebView JPEG sequences in the exact order of the 38-shot edit."""
from __future__ import annotations
import argparse, hashlib, json, os, subprocess, sys, time
from pathlib import Path as P
def read(p): return json.loads(P(p).read_text("utf-8"))
def put(p,value): P(p).write_text(json.dumps(value,ensure_ascii=False,indent=2), "utf-8")
def sha(p):
    with P(p).open("rb") as f: return hashlib.file_digest(f,"sha256").hexdigest()
def run_json(args): return json.loads(subprocess.check_output(args, text=True, encoding="utf-8"))
def probe(path):
    return run_json(["ffprobe","-v","error","-show_entries","stream=codec_name,width,height,avg_frame_rate,nb_frames,pix_fmt,duration,r_frame_rate,color_range,color_space:format=duration,bit_rate,size","-of","json",str(path)])
def validate_shot(folder,idx,table,shots):
    q=folder+"_"+str(idx).zfill(2)
    header=read(q+".ok")
    events=read(q+"-events.json")
    scene,index,n,_,_=table[idx]
    if header["i"]!=idx or header["scene"]!=scene or header["length"]!=n or header["idx"]!=index:
        raise ValueError(f"{q} has a stale manifest")
    if len(events)!=header["events"] or any(e[0]<0 or e[0]>=n for e in events):
        raise ValueError(f"{q} events out of bounds")
    source=header["revision"]+".html"
    if source not in shots: shots[source]=sha(source)
    if shots[source]!=header["sha"]: raise ValueError(f"{q} comes from a different render source")
    log=P(q+".log").read_text("utf-8")
    if "ERROR" in log or "Check [[],0]" not in log: raise ValueError(f"{q} incomplete capture")
    if len(list(P(q).glob("*.jpg")))!=n: raise ValueError(f"{q} frame count")
    return {**header,"path":q,"eventsSha":sha(q+"-events.json")}
def badge_graph(headers,side,fmt):
    ids={q['i'] for q in headers}
    if ids and ids <= {3,4,6}:off={3:48,4:42,6:45};stage=False
    elif ids and ids <= {20,21,22,23}:off={i:195 for i in ids};stage=True
    else:raise ValueError('Badge pass only accepts a single family of recorded overlays')
    x,y,w=(78,200 if stage else 208,50) if side=='p' else (92,68,48)
    intervals=[]
    for q in headers:
        a=q["offset"];stop=312 if stage else q['length']-1
        intervals.append(f"between(n,{a+off[q['i']]},{a+stop})")
    return f"[0:v]{fmt}[base];[1:v]scale={w}:{w}:flags=lanczos,format=yuva420p[icon];[base][icon]overlay={x}:{y}:eof_action=repeat:repeatlast=1:enable='{'+'.join(intervals)}'[v]"

def encode(headers, target, fps, settings, passno):
    total=sum(r["length"] for r in headers)
    keyframes=",".join(f'{r["offset"]/fps:.6f}' for r in headers)
    fmt="scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p,setsar=1"
    argv=["ffmpeg","-hide_banner","-nostdin","-loglevel","error","-y","-threads","3",
        "-f","image2pipe","-framerate",str(fps),"-c:v","mjpeg","-i","pipe:0","-an",
        "-filter_threads","2","-vf",fmt,"-c:v","libx264","-threads",str(settings.threads),
        "-preset",settings.preset,"-profile:v","high","-level:v","4.1",
        "-g","120","-keyint_min","12","-force_key_frames",keyframes,
        "-pix_fmt","yuv420p","-fps_mode","cfr","-color_range","tv","-colorspace","bt709",
        "-color_primaries","bt709","-color_trc","bt709"]
    if settings.badge:
        j=argv.index("-an")
        k=argv.index("-c:v",j)
        argv[j:k]=["-i",str(settings.badge),"-filter_complex_threads","2","-filter_complex",badge_graph(headers,settings.orientation,fmt),"-map","[v]","-an"]
    if settings.bitrate:
        argv+=["-b:v",f"{settings.bitrate}k","-maxrate",str(settings.bitrate*3)+"k","-bufsize",str(settings.bitrate*5)+"k",
             "-pass",str(passno),"-passlogfile",str(target.with_suffix(""))+"-stat"]
    else:
        argv+=["-crf",str(settings.crf),"-maxrate","12800k","-bufsize","24576k"]
    if passno==1: argv+=["-f","null",os.devnull]
    else: argv+=["-movflags","+faststart","-video_track_timescale","30000",str(target)]
    t=time.monotonic(); sent=0
    p=subprocess.Popen(argv,stdin=subprocess.PIPE,bufsize=2**20)
    try:
        for row in headers:
            name=row["path"]; digest=hashlib.sha256()
            for k in range(row["length"]):
                b=P(name,f"{k:04}.jpg").read_bytes()
                if not b.startswith(b"\xff\xd8") or not b.endswith(b"\xff\xd9"): raise ValueError(f"truncated JPEG {name}/{k:04}.jpg")
                digest.update(b)
                p.stdin.write(b); sent+=1
            if digest.hexdigest()!=row["digest"]: raise ValueError(f"stale source {name}")
            print("pass",passno, "shot",name,"sent", sent, "/", total, round(sent/max(1,time.monotonic()-t),1),"fps",flush=True)
        p.stdin.close()
        if p.wait(timeout=240)!=0: raise ValueError(f"encoder returned {p.returncode}")
    except BaseException:
        p.kill();p.wait(timeout=15);raise
def verify(path,n,w,h):
    data=probe(path)
    if len(data["streams"])!=1:raise ValueError("expected video-only track")
    s=data["streams"][0]
    if s["codec_name"]!="h264" or s["pix_fmt"]!="yuv420p" or s["color_space"]!="bt709":raise ValueError(s)
    if (s["width"],s["height"])!=(w,h) or s["avg_frame_rate"]!="30/1" or int(s["nb_frames"])!=n or abs(float(s["duration"])-n/30)>1e-4:raise ValueError(s)
    subprocess.run(["ffmpeg","-hide_banner","-v","error","-xerror","-threads","3","-i",str(path),"-map","0:v:0","-f","null",os.devnull],check=True,timeout=600)
    data["sha256"]=sha(path)
    return data
if __name__=="__main__":
    cli=argparse.ArgumentParser()
    cli.add_argument("orientation",choices=["w","p"])
    cli.add_argument("target",type=P)
    cli.add_argument("--scenes",help="Optional comma-separated list for a proof render")
    cli.add_argument("--crf",type=float,default=19.3)
    cli.add_argument("--bitrate",type=int,help="Use 2-pass H.264, in Kbps")
    cli.add_argument("--threads",type=int,default=6)
    cli.add_argument("--preset",choices=["fast","medium","slow","veryfast"],default="medium")
    cli.add_argument("--badge",type=P,help="Render a refreshed game badge over compatible source frames")
    settings=cli.parse_args()
    if settings.target.suffix!=".mp4":raise ValueError("Use an .mp4 output")
    table=read("reel9.json"); order=read("order.json")
    if sorted(order)!=list(range(len(table))):raise ValueError("Invalid shot order")
    if settings.scenes: order=list(map(int,settings.scenes.split(",")))
    w,h=(1920,1080) if settings.orientation=="w" else (1080,1920)
    offset=0; manifest={"width":w,"height":h,"fps":30,"renders":{},"shots":[]}
    for idx in order:
        header=validate_shot(settings.orientation+"9",idx,table,manifest["renders"])
        header["offset"]=offset;offset+=header["length"]
        manifest["shots"].append(header)
    if settings.badge:manifest["badge"]=sha(settings.badge)
    manifest["frames"]=offset
    if settings.bitrate:encode(manifest["shots"],settings.target,30,settings,1)
    encode(manifest["shots"],settings.target,30,settings,2 if settings.bitrate else 0)
    manifest["video"]=verify(settings.target,offset,w,h)
    put(settings.target.with_suffix(".verification.json"),manifest)
    print(json.dumps(manifest["video"],ensure_ascii=False))
