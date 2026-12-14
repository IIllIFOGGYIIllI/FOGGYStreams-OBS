"use strict";

const ROSTER_FALLBACK_NAMES=["AJ Styles","AJ Lee","Akira Tozawa","Alba Fyre","Aleister Black","Alex Shelley","Alexa Bliss","Alundra Blayze","Andre Chase","Andre The Giant","Angel","Angelo Dawkins","Apollo Crews","Asuka","Austin Theory","Axiom","B-Fab","Batista","Bayley","Becky Lynch","Berto","Bianca Belair","Big E","Billy Gunn","Blake Monroe","Boogeyman","Booker T","Bray Wyatt","Bret Hart","Brie Bella","British Bulldog","Brock Lesnar","Bron Breakker","Bronson Reed","Brooks Jensen","Brutus Creed","Bubba Ray Dudley","Bull Nakano","Cactus Jack","Candice LeRae","Carmelo Hayes","Chad Gable","Charlie Dempsey","Charlotte Flair","Chelsea Green","Chris Sabin","Chyna","CM Punk","Cody Rhodes","Cruz Del Toro","D-Von Dudley","Damian Priest","Danhausen","DDP","Dexter Lumis","Diesel","Dominik Mysterio","Dragon Lee","Drew McIntyre","Dude Love","Dusty Rhodes","Eddie Guerrero","El Grande Americano","El Hijo del Vikingo","Elton Prince","Eric Bischoff","Erick Rowan","Erik","Ethan Page","Eve Torres","Fallon Henley","Finn Bálor","Giulia","Goldberg","Grayson Waller","Gunther","Hank Walker","Hulk Hogan","Ilja Dragunov","Ivar","Ivy Nile","IYO SKY","Izzi Dame","Jacob Fatu","Jacy Jayne","Jade Cargill","Jaida Parker","JBL","JC Mateo","JD McDonagh","Je'Von Evans","Jeff Hardy","Jey Uso","Jimmy Uso","Joaquin Wilde","Joe Gacy","Joe Hendry","John Cena","Johnny Gargano","Jordynne Grace","Josh Briggs","Julius Creed","Kairi Sane","Kane","Karmen Petrovic","Kelani Jordan","Kelly Kelly","Ken Shamrock","Kevin Nash","Kevin Owens","Kiana James","King Booker","Kit Wilson","Kofi Kingston","Kurt Angle","LA Knight","Lash Legend","Lex Luger","Lexis King","Lita","Liv Morgan","Logan Paul","Lola Vice","Ludwig Kaiser","Lyra Valkyria","Macho Man Randy Savage","Mankind","Mark Henry","Maryse","Matt Cardona","Matt Hardy","Maxxine Dupri","Michelle McCool","Michin","Mick Foley","Molly Holly","Montez Ford","Myles Borne","Naomi","Natalya","Nathan Frazer","New Jack","Nia Jax","Nikki Bella","Nikki Cross","Nikkita Lyons","Noam Dar","Oba Femi","Omos","Otis","Penta","Pete Dunne","Piper Niven","R-Truth","Randy Orton","Raquel Rodriguez","Razor Ramon","Rey Fenix","Rey Mysterio","Rhea Ripley","Rikishi","Rob Van Dam","Roman Reigns","Roxanne Perez","Rowdy Roddy Piper","Rusev","Sami Zayn","Santos Escobar","Scott Hall","Seth Rollins","Shawn Michaels","Sheamus","Shinsuke Nakamura","Sol Ruca","Solo Sikoa","Stephanie McMahon","Stephanie Vaquer","Stone Cold Steve Austin","Talla Tonga","Tama Tonga","Tatum Paxley","The Miz","The Rock","Thea Hail","Tiffany Stratton","Tommaso Ciampa","Tonga Loa","Torrie Wilson","Trick Williams","Triple H","Trish Stratus","Tyler Bate","Ultimate Warrior","Umaga","Uncle Howdy","Undertaker","Vader","Victoria","Wade Barrett","Wendy Choo","Wren Sinclair","Xavier Woods","Yokozuna","Zaria","Zelina","Zoey Stark"];
const ROSTER_ALIASES={"miz":"The Miz","fenix":"Rey Fenix","ray fenix":"Rey Fenix","jeff":"Jeff Hardy","gable":"Chad Gable","iyo":"IYO SKY","io shirai":"IYO SKY","walter":"Gunther","hbk":"Shawn Michaels","hhh":"Triple H","stone cold":"Stone Cold Steve Austin","steve austin":"Stone Cold Steve Austin","the undertaker":"Undertaker","undertaker":"Undertaker","rock":"The Rock","aj":"AJ Styles","r truth":"R-Truth","demon finn balor":"Finn Bálor","randy savage":"Macho Man Randy Savage","penta el zero miedo":"Penta","drew myintyre":"Drew McIntyre","drew macintyre":"Drew McIntyre","pentagon jr":"Penta","pentagon junior":"Penta"};
const ROSTER_GENERATED=typeof GENERATED_ROSTER==="object"&&GENERATED_ROSTER?GENERATED_ROSTER:{};
const ROSTER_REPORT=typeof GENERATED_COVERAGE==="object"&&GENERATED_COVERAGE?GENERATED_COVERAGE:{status:"not-built",expected:null,indexed:0,verified:0,missing:[]};
const rosterKey=v=>String(v??"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
const ROSTER_NAMES=[...new Set([...Object.keys(ROSTER_GENERATED),...ROSTER_FALLBACK_NAMES])];
function portraitList(value){return (Array.isArray(value)?value:[value]).filter(x=>typeof x==="string"&&(/^https:\/\//i.test(x)||/^(?:\.\.\/)?assets\/roster\/[a-z0-9][a-z0-9._-]*\.(?:png|jpe?g|webp|avif|gif)$/i.test(x)))}
function rosterLibrary(custom={}){return {...Object.fromEntries(Object.entries(ROSTER_GENERATED).filter(([n,u])=>portraitList(u).length)),...custom}}
function rosterName(value,custom={}){const k=rosterKey(value);const all=[...new Set([...Object.keys(custom),...ROSTER_NAMES])];return all.find(n=>rosterKey(n)===k)||ROSTER_ALIASES[k]||String(value??"").trim()}
function lookupPortrait(lib,name){const k=rosterKey(name);return lib[name]??Object.entries(lib).find(([n])=>rosterKey(n)===k)?.[1]??""}
function rosterPortraitCandidates(value,custom={}){const n=rosterName(value,custom);return [...new Set([...portraitList(lookupPortrait(custom,n)),...portraitList(lookupPortrait(ROSTER_GENERATED,n))])]}
function rosterPortrait(value,custom={}){return rosterPortraitCandidates(value,custom)[0]||""}
// These source PNGs have been checked against their WWE roster derivatives.


function portraitError(img) {
  let next = [];
  try { next = JSON.parse(img.dataset.candidates || "[]"); } catch {}
  if (Array.isArray(next) && next.length) {
    const source = next.shift();
    img.dataset.candidates = JSON.stringify(next);
    img.src = source;
    return;
  }
  img.hidden = true;
  img.dispatchEvent(new Event("portraitmissing"));
}

function portraitAttributes(value, custom = {}, override = "", broadcast = false) {
  return [...new Set([...portraitList(override), ...rosterPortraitCandidates(value, custom)])];
}
