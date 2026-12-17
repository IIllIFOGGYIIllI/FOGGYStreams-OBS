"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const source=fs.readFileSync("wwe-2k26/production.js","utf8");
const start=source.indexOf(" function rumbleNameSimilarity("),end=source.indexOf(" function makeRumbleOcrVariants(",start);
assert.ok(start>=0&&end>start,"Rumble OCR helper block must exist");
const context=vm.createContext({
 ROSTER_NAMES:["Axiom","Rey Mysterio","CM Punk","Stone Cold Steve Austin","Brutus Creed","JD McDonagh"],
 d:{roster:{}},
 rosterKey:v=>String(v??"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim()
});
vm.runInContext(source.slice(start,end),context);
const call=expression=>vm.runInContext(expression,context);
assert.equal(call('parseRumbleDigitRead("21")'),21);
assert.equal(call('parseRumbleDigitRead("2 1")'),21);
assert.equal(call('parseRumbleDigitRead("i 2")'),null,"Letter i must never become digit 1");
assert.equal(call('parseRumbleDigitRead("g")'),null,"Letter g must never become digit 9");
assert.equal(call('parseRumbleDigitRead("2g")'),null,"Mixed letters and digits must be rejected");
assert.equal(call('parseRumbleDigitRead("31")'),null,"Out-of-range entry must be rejected");
assert.equal(call('parseRumbleDigitRead("0")'),null);
assert.equal(call('parseDetectedRumbleEntrant("21 | REY MYSTERIO \'08").name'),"Rey Mysterio");
assert.equal(call('parseDetectedRumbleEntrant("21 | REY MYSTERIO \'08").number'),21);
assert.equal(call('matchDetectedRumbleName("AXIOM gEReads rhe 9 and a g").name'),"Axiom");
const agreed=call('chooseRumbleDigitConsensus([{number:21,raw:"21",confidence:82},{number:21,raw:"2 1",confidence:76},{number:12,raw:"12",confidence:80}])');
assert.equal(agreed.number,21,"Majority of independent reads should select #21");
const conflict=call('chooseRumbleDigitConsensus([{number:21,raw:"21",confidence:82},{number:12,raw:"12",confidence:80}])');
assert.equal(conflict.number,null,"Conflicting reads must remain unreadable");
const single=call('chooseRumbleDigitConsensus([{number:21,raw:"21",confidence:82}])');
assert.equal(single.number,null,"A single read must not be trusted");
assert.ok(source.includes('tessedit_char_whitelist:"0123456789"'),"Number pass must be digits-only");
assert.ok(source.includes("numberRect"),"Number recognition must use its own calibrated selection");
assert.ok(source.includes('for(const mode of ["7","8"])'),"Number OCR must use word/line segmentation only");
assert.ok(source.includes("recognizeRumblePip(worker,image,rect,digitRect)"),"PIP name and number crops must be independent");
assert.ok(source.includes('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'),"Name pass must include letters");
assert.ok(!source.includes('raw.replace(/[gG]/g,"9")'),"No letter-to-digit substitutions allowed");
assert.ok(!source.includes("reconcileRumbleEntryNumber"),"Entry sequence must not invent a number");
assert.equal(call('rumblePixelBounds({x:0.75,y:0.1,w:0.004,h:0.015},1920,1080).w'),8,"Single-digit selection must preserve source pixels");
assert.equal(call('rumbleFitRect(640,420,1920,1080).y'),30,"Letterboxed capture geometry must map to actual image");
assert.equal(call('rumbleFitRect(640,420,1920,1080).h'),360);
assert.ok(source.includes('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'),"Name OCR must preserve numeric roster suffixes");
assert.ok(source.includes('id="prs-number-preview"')&&source.includes('id="prs-name-preview"'),"OCR inputs must be visible");
assert.equal(call('rumblePixelBounds(rumbleDefaultArea("number"),1536,864).x'),1052);
assert.equal(call('rumblePixelBounds(rumbleDefaultArea("name"),1536,864).w'),315);
assert.equal(call('rumbleBannerPresent({blue:.78,ink:50,left:1,right:12},{white:.73,ink:100,left:2,right:80})'),true);
assert.equal(call('rumbleBannerPresent({blue:.12,ink:50,left:1,right:12},{white:.73,ink:100,left:2,right:80})'),false);
assert.ok(source.includes('for(const mode of ["6","11"])'),"Name recognition must support multiple lines");
assert.ok(source.includes('function exactRumbleName('),"Auto scan must require an exact full name");
console.log("Rumble OCR regression tests passed: calibrated geometry, banner gating, strict digits and multiline names.");
