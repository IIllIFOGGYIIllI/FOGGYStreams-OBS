"""Stage CC0 isolated firework samples; preserve natural recordings and derive burst offsets."""
import array, html, json, math, re, subprocess, sys, tempfile, urllib.request
from pathlib import Path

SOURCES = [
 ("rocket",336008,4921277,"Rudmer_Rotteveel",2.391),
 ("burst1",336011,4921277,"Rudmer_Rotteveel",1.048),
 ("burst2",336006,4921277,"Rudmer_Rotteveel",None),
 ("echo",336009,4921277,"Rudmer_Rotteveel",3.485),
 ("crackle",750682,16236894,"LukaCafuka",1.674),
 ("tail",140711,367313,"j1987",1.052),
 ("burst3",336005,4921277,"Rudmer_Rotteveel",1.016),
 ("burst4",336004,4921277,"Rudmer_Rotteveel",.960),
 ("burst5",336010,4921277,"Rudmer_Rotteveel",1.394),
 ("echo2",736641,None,"vialgames",6.607),
 ("crackle2",588198,None,"el_boss",2.714),
]
def get(url):
    req=urllib.request.Request(url,headers={"User-Agent":"FOGGYStreams-OBS/1.4 (CC0 sound effects)"})
    with urllib.request.urlopen(req,timeout=15) as r:
        return r.read(3_000_000)
def fetch(sid,uid,author):
    urls=[]
    if uid:
        urls.extend(f"https://cdn.freesound.org/previews/{sid//1000}/{sid}_{uid}-{q}.mp3" for q in ("hq","lq"))
    page=f"https://freesound.org/people/{author}/sounds/{sid}/"
    try:
        markup=html.unescape(get(page).decode("utf-8",errors="replace")).replace("\\/","/")
        urls.extend(re.findall(r"https?://(?:cdn\.)?freesound\.org/(?:data/)?previews/"+str(sid//1000)+"/"+str(sid)+r"_\d+-(?:hq|lq)\.mp3",markup))
    except Exception as e:
        print(f"Source page lookup {sid}: {e}")
    for url in dict.fromkeys(urls):
        try:
            raw=get(url)
            if len(raw)<1000 or raw[:1]==b"<": raise ValueError("not audio")
            return raw,url
        except Exception as e:
            print(f"Preview {sid}: {e}")
    raise RuntimeError(f"No public audio preview retrieved for {sid}")
def run(*args):
    return subprocess.check_output(args,stderr=subprocess.STDOUT)
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
manifest={}
with tempfile.TemporaryDirectory() as temp:
    for name,sid,uid,author,expected in SOURCES:
        try:
            raw,url=fetch(sid,uid,author)
            f=Path(temp)/f"{sid}.mp3";f.write_bytes(raw)
            duration=float(run("ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(f)))
            if not .3<duration<9 or expected and abs(duration-expected)>.5: raise ValueError(f"Unexpected duration {duration}")
            pcm=run("ffmpeg","-nostdin","-v","error","-i",str(f),"-f","s16le","-ac","1","-ar","16000","-")
            a=array.array("h");a.frombytes(pcm)
            # Use the first strong transient for ordinary bursts; the rocket's loudest
            # short window represents its terminal pop. Preserve the recorded lead-in.
            hop=80
            rms=[math.sqrt(sum(v*v for v in a[i:i+hop])/max(1,len(a[i:i+hop]))) for i in range(0,len(a),hop)]
            peak=max(rms)
            if peak<30: raise ValueError("Silent sample")
            onset=(rms.index(peak) if name=="rocket" else next(i for i,v in enumerate(rms) if v>=peak*.36))*hop/16000
            peak_amp=max(abs(v) for v in a)
            gain=min(12,20*math.log10(0.80*32767/max(1,peak_amp)))
            output=out/f"{name}.ogg"
            run("ffmpeg","-nostdin","-v","error","-y","-i",str(f),"-af",f"volume={gain:.2f}dB","-ar","44100","-ac","2","-c:a","libvorbis","-q:a","5",str(output))
            manifest[name]={"file":output.name,"peak":round(onset,3),"duration":round(duration,3),"id":sid,"author":author,"license":"CC0-1.0","source":f"https://freesound.org/people/{author}/sounds/{sid}/"}
            print(f"Verified sample {name}: {duration:.2f}s; transient {onset:.3f}s; {url}")
        except Exception as e:
            print(f"::warning::Sample {name} unavailable: {e}")
    if not {"rocket","burst1","echo","crackle"}<=manifest.keys():
        raise RuntimeError("Required sample bank incomplete; preserve previous deployed pack rather than publishing a silent replacement.")
    (out/"manifest.json").write_text(json.dumps(manifest,indent=2)+"\n")
print(f"Isolated sample bank: {len(manifest)} verified recordings")
