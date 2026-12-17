"use strict";
// Real-image marker regression; no OBS connection, storage changes, or video upload.
// Requires Playwright/Chromium and ffmpeg on the development machine.
// Usage: node tests/rumble-replay-check.cjs <directory containing replay MP4s>
// The three clips were supplied for debugging. They are not stored in the repository.
const fs=require("node:fs"),path=require("node:path"),{execFileSync}=require("node:child_process"),assert=require("node:assert/strict");
const {chromium}=require("playwright");
const source=fs.readFileSync("wwe-2k26/production.js","utf8"),start=source.indexOf(" function rumbleNameSimilarity("),end=source.indexOf(" function makeRumbleOcrVariants(",start);
assert.ok(start>=0&&end>start);
const manifest=[
 {file:"Replay 2026-12-18 05-23-16.mp4",victim:"Akira Tozawa",negative:[5,16,19],positive:[25,28],slot:4},
 {file:"Replay 2026-12-18 05-29-03.mp4",victim:"Booker T",negative:[5,19,21],positive:[24.5,27],slot:3},
 {file:"Replay 2026-12-18 05-39-27.mp4",victim:"Joaquin Wilde",negative:[1,4,6],positive:[8.5,10],slot:4}
];
(async()=>{if(!process.argv[2])throw Error("Provide the directory containing the three original recordings.");const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});let failures=0,total=0;try{const page=await browser.newPage();await page.evaluate(code=>{window.__markerTest=new Function(code+";return image=>rumbleEliminationMarkers(image);")()},source.slice(start,end));for(const item of manifest){const file=path.join(process.argv[2],item.file);assert.ok(fs.existsSync(file),"Missing recording: "+item.file);for(const [times,expected] of [[item.negative,[]],[item.positive,[item.slot]]])for(const time of times){const png=execFileSync("ffmpeg",["-v","error","-ss",String(time),"-i",file,"-frames:v","1","-f","image2pipe","-vcodec","png","pipe:1"],{maxBuffer:16*1024*1024});const result=await page.evaluate(async url=>{const image=new Image();image.src=url;await image.decode();return window.__markerTest(image).map(h=>({slot:h.slot+1,score:h.score}))},"data:image/png;base64,"+png.toString("base64"));const pass=JSON.stringify(result.map(x=>x.slot))===JSON.stringify(expected);total++;if(!pass)failures++;console.log(JSON.stringify({victim:item.victim,time,expected,result,pass}))}}}finally{await browser.close()}console.log(total-failures+"/"+total+" sampled frames passed. Marker detection only; this does not validate OCR, temporal attribution, or live capture.");if(failures)process.exitCode=1})().catch(e=>{console.error(e);process.exitCode=1});
