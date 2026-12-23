"use strict";
// Original synthesized sound design: no third-party samples or recorded music.
function rlAudioConfig(custom={}){const c=custom.audio||{},v=Number(c.volume);return {enabled:c.enabled!==false,volume:c.volume==null||c.volume===""||!Number.isFinite(v)?35:Math.max(0,Math.min(100,v)),bed:c.bed===true}}
const RL_BED_SECONDS=96;
function rlSoundSamples(kind,rate=22050){const opening=kind==="opening",bed=kind==="bed",length=bed?RL_BED_SECONDS:opening?1.45:.78,n=Math.round(rate*length),samples=new Float32Array(n);let seed=6281,low=0;
 const roots=[55,55,43.6535,43.6535,65.4064,65.4064,49,49],pattern=[0,0,7,0,12,0,7,0],ratio=pattern.map(n=>2**(n/12));
 const tone=(f,t)=>Math.sin(2*Math.PI*f*t),dec=(t,d)=>t<0?0:Math.exp(-t/d),hit=(t,f)=>t<0?0:tone(f,t)*dec(t,.13);
 for(let i=0;i<n;i++){const t=i/rate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/2147483648-1;low+=.11*(noise-low);let y;
 if(bed){
 // 48 bars at 120 BPM. Same rhythmic pulse, instrumentation and level throughout.
 const bar=Math.floor(t/2),phase=t%2,beat=t%.5,step=Math.floor(phase/.25),pulse=phase%.25,root=roots[bar%8],f=root*ratio[step];
 const kick=Math.sin(2*Math.PI*(52*beat+3*(1-Math.exp(-beat*32))))*dec(beat,.085);
 const hat=(noise-low)*dec(pulse,.036)*(step%2?.75:1);
 const backbeat=(phase+.5)%1,snare=(.72*(noise-low)+.28*tone(175,backbeat))*dec(backbeat,.075);
 const env=Math.min(1,pulse/.008)*dec(pulse,.18),bass=(tone(f,pulse)+.24*tone(f*2,pulse)+.08*tone(f*3,pulse))*env;
 const chord=(tone(root*4,t)+.6*tone(root*4*1.5,t)+.3*tone(root*8,t))*.04;
 const synth=tone(f*4,pulse)*env*(step%4===2?.055:.025);
 y=.29*kick+.075*hat+.12*snare+.18*bass+chord+synth;
 }
 else{const peak=opening?.48:.26,w=Math.exp(-Math.pow((t-peak)/(opening?.21:.15),2)),whoosh=(noise-low*.6)*w;const z=t-peak;const boom=z<0?0:Math.sin(2*Math.PI*(58*z+4*(1-Math.exp(-z*20))))*dec(z,.18);const clang=hit(z,196)+.45*hit(z,293.7)+.16*hit(z,659.3);const lift=tone(110,t)*Math.min(1,t*3)*w;y=.23*whoosh+.38*boom+.15*clang+.12*lift;if(opening)y+=.12*hit(t-.82,147)}
 const fade=Math.min(1,i/(rate*(bed?.006:.012)),(n-1-i)/(rate*(bed?.006:.035)));samples[i]=Math.max(-.95,Math.min(.95,y*fade))}
 return samples}
function rlSoundWav(samples,rate=22050){const buf=new ArrayBuffer(44+samples.length*2),d=new DataView(buf);const tag=(at,s)=>{for(let i=0;i<s.length;i++)d.setUint8(at+i,s.charCodeAt(i))};tag(0,"RIFF");d.setUint32(4,buf.byteLength-8,true);tag(8,"WAVE");tag(12,"fmt ");d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,rate,true);d.setUint32(28,rate*2,true);d.setUint16(32,2,true);d.setUint16(34,16,true);tag(36,"data");d.setUint32(40,samples.length*2,true);for(let i=0;i<samples.length;i++)d.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,samples[i]))*32767),true);return new Uint8Array(buf)}
const rlSoundURLs=new Map();
function rlSoundURL(kind){if(!rlSoundURLs.has(kind)){const data=rlSoundWav(rlSoundSamples(kind));rlSoundURLs.set(kind,URL.createObjectURL(new Blob([data],{type:"audio/wav"})))}return rlSoundURLs.get(kind)}
function rlMakeSoundPlayer(AudioImpl=Audio){let fx=null,bed=null;function stop(a){if(a){a.pause();a.currentTime=0}}const play=(kind,v,loop=false)=>{const a=new AudioImpl(rlSoundURL(kind));a.volume=Math.max(0,Math.min(1,v));a.loop=loop;const result=a.play();return {a,result}};return {cue(kind,v){stop(fx);fx=null;if(v<=0)return Promise.resolve();const x=play(kind,v);fx=x.a;return Promise.resolve(x.result)},bed(v){if(v<=0){stop(bed);bed=null;return Promise.resolve()}if(bed){bed.volume=v;return Promise.resolve()}const x=play("bed",v,true);bed=x.a;return Promise.resolve(x.result).catch(err=>{if(bed===x.a)bed=null;throw err})},stop(){stop(fx);stop(bed);fx=bed=null},stopBed(){stop(bed);bed=null}}}
function rlSoundCueState(air,index,now){if(!air||!["event-card","match-card","up-next","tournament","match-result","championship","mystery-reveal"].includes(air.graphic))return null;const revision=Number(air.revision)||0;if(!revision)return null;if(air.graphic==="event-card"){const start=Number(air.rundownStart)||revision;if(index===null)return null;const boundary=start+(index<0?0:1600+index*7000);return {key:"rundown:"+start+":"+index,kind:index<0?"opening":"transition",fresh:now-boundary>=-150&&now-boundary<1400,bed:now>=start}}return {key:air.graphic+":"+revision,kind:"transition",fresh:now-revision>=-150&&now-revision<1400,bed:false}}
