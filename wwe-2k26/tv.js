"use strict";
const TV_ROSTER=rosterLibrary();
const RL_BELT_FILES=Object.freeze({"wwe championship":"undisputed-championship.png","world heavyweight championship":"world-heavyweight-championship_new.png","intercontinental championship":"wwe-intercontinental-championship-2019.png","united states championship":"wwe-united-states-championship-2020.png","wwe tag team championship":"wwe-tag-team-championship-25.png","world tag team championship":"world-tag-team-championship-25.png","wwe women's championship":"womens-undisputed-championship.png","women's world championship":"womens-world-championship.png","women's intercontinental championship":"women-s-intercontinental-championship.png","women's united states championship":"women-s-united-states-championship.png","wwe women's tag team championship":"wwe-womens-tag-team-championship.png"}),RL_BELT_ALIASES=Object.freeze({"undisputed wwe championship":"wwe championship","wwe undisputed championship":"wwe championship","wwe intercontinental championship":"intercontinental championship","wwe united states championship":"united states championship","women's tag team championship":"wwe women's tag team championship","wwe women's intercontinental championship":"women's intercontinental championship","wwe women's united states championship":"women's united states championship","wwe women's world championship":"women's world championship"});
function rlBeltFile(name){const key=String(name||"").normalize("NFKC").trim().toLowerCase().replace(/[’]/g,"'").replace(/\s+/g," ");const canonical=Object.hasOwn(RL_BELT_ALIASES,key)?RL_BELT_ALIASES[key]:key;return Object.hasOwn(RL_BELT_FILES,canonical)?RL_BELT_FILES[canonical]:"";}
function rlBeltImage(name,e,cls=""){const file=rlBeltFile(name);if(!file)return "";const remote="https://www.thesmackdownhotel.com/images/wrestling/titles/wwe2k23/"+file;return '<img class="tv-belt '+cls+'" src="assets/belts/'+file+'" alt="'+e(name)+' belt" data-fallback="'+remote+'" onerror="if(this.dataset.fallback){const u=this.dataset.fallback;delete this.dataset.fallback;this.src=u}else{this.hidden=true;this.parentElement.classList.add(\'belt-unavailable\')}">';}


const RL_RUNDOWN_OPEN=1600,RL_RUNDOWN_CARD=7000;
function rlRundownIndex(count,started,now){if(count<=0)return -1;const ms=Math.max(0,now-started);return ms<RL_RUNDOWN_OPEN?-1:Math.min(count-1,Math.floor((ms-RL_RUNDOWN_OPEN)/RL_RUNDOWN_CARD))}
function rlRundownPeople(m,p={}){if(!m.rlWorldSlot||m.people.length>=2)return m.people||[];const [r,i]=m.rlWorldSlot,br=p.bracket?.[r]?.[i]?.people;return [0,1].map(k=>{const v=br?.[k];return v&&v.name&&v.name!=="TBD"?v:{name:r===1?"Winner of QF "+(i*2+k+1):r===2?"Winner of SF "+(k+1):"TBD",pending:true}})}

function tvGraphic(mode,s,frame,e){
 const params=new URLSearchParams(location.search),scene=params.get("scene");const demo=params.get("demo")==="1"&&scene!=="program"&&scene!=="preview";if(!demo&&!graphicReady(s.productionAir||{},mode))return "";
 let p=s.productionAir||{},m=p.match||{people:[],type:"",title:"",winner:"",method:""};
 if(demo){const people=[{name:"Cody Rhodes"},{name:"Roman Reigns",hidden:false}];m={people,format:"One On One",type:"Normal",title:"Undisputed WWE Championship",winner:"Cody Rhodes",method:"Pinfall",main:true};p={event:"Ringside Live",theme:"Ringside Live",rundownScope:"remaining",match:m,matches:[{...m,winner:""},{people:[{name:"Liv Morgan"},{name:"IYO SKY"}],title:"Women's World Championship",type:"Normal"}],active:0,title:{name:"Undisputed WWE Championship",holder:"Cody Rhodes"},reveal:{name:"Roman Reigns"},tournamentName:"King Of The Ring",bracket:[[{people:[{name:"Cody Rhodes"},{name:"Gunther"}],winner:{name:"Cody Rhodes"}},{people:[{name:"CM Punk"},{name:"Seth Rollins"}],winner:null},{people:[{name:"Randy Orton"},{name:"Roman Reigns"}],winner:null},{people:[{name:"Mystery Superstar",hidden:true},{name:"TBD"}],winner:null}],[{people:[{name:"Cody Rhodes"},{name:"TBD"}],winner:null},{people:[{name:"TBD"},{name:"TBD"}],winner:null}],[{people:[{name:"TBD"},{name:"TBD"}],winner:null}]],rumbleName:"Royal Rumble",rumbleExpected:30,rumble:Array.from({length:30},(_,i)=>({number:i+1,name:i===0?"Cody Rhodes":i===1?"Gunther":i===2?"Randy Orton":"Awaiting Entry",status:i===0?"In Ring":i===1?"Eliminated":i===2?"In Ring":"Waiting",elims:i===0?1:0})),rumbleNotice:{kind:"Entrant",name:"Randy Orton",number:3,until:Date.now()+10000}}}
 if(demo&&params.get("special")==="nye"){p={...p,event:RL_NYD_EVENT,theme:RINGSIDE_THEME};const list=rlNYEMatches().map(productionModel().match),i=Math.max(0,Math.min(list.length-1,Math.trunc(Number(params.get("match"))||1)-1));if(["match-card","event-card","up-next","championship"].includes(mode)){m=list[i];p={...p,match:m,matches:list,active:i,title:{name:m.title||"World Heavyweight Championship",holder:m.title?m.people[0].name:"Seth Rollins"}}}}
 const themes={"Ringside Live":["#D90B23","#0B0C10","#C5CAD3"],Raw:["#e00019","#3c040c","#ffeced"],SmackDown:["#2269ff","#051649","#d6e9ff"],NXT:["#f1cb35","#362704","#ffefd1"],PLE:["#dbb45b","#422706","#fff4c6"],"Night Of Champions":["#e8c77b","#3d290a","#fff4ce"],"Royal Rumble":["#3887e8","#0c2355","#ebf4ff"],WrestleMania:["#b9e0ff","#15254b","#f0fcff"],SummerSlam:["#ff8c27","#482309","#ffe8bd"],"Survivor Series":["#e45c3e","#3b1010","#fff2e0"],"Money In The Bank":["#34d38b","#083924","#e4fff1"],Custom:["#ad87ff","#231548","#f5edff"]};
 let theme=ringsideTheme(p,s)?"Ringside Live":themes[p.theme]?p.theme:((p.event||s.event||"").toLowerCase().includes("night of champions")?"Night Of Champions":p.theme||"PLE");let [ac,bg,hi]=themes[theme]||themes.PLE;
 if(mode==="royal-rumble"&&!ringsideTheme(p,s)){[ac,bg,hi]=themes["Royal Rumble"];theme="Royal Rumble";}
 const c=p.custom||{},L=k=>customText(c,k);const nye=rlNewYearSpecial(p.event||s.event)&&ringsideTheme(p,s);ac=nye?"#d8b36b":customColor(c.colors?.accent,ac);bg=nye?"#15141a":customColor(c.colors?.background,bg);hi=nye?"#f5e4b9":customColor(c.colors?.highlight,hi);const event=nye?RL_NYD_LABEL:p.event||s.event||"WWE 2K26",roster={...TV_ROSTER,...(p.roster||{})};
 const safe=u=>{if(typeof u==="string"&&/^(?:\.\.\/)?assets\/roster\/[a-z0-9][a-z0-9._-]*\.(?:png|jpe?g|webp|avif|gif)$/i.test(u))return u;try{const x=new URL(u);return x.protocol==="https:"?x.href:""}catch{return ""}};
 const pic=x=>x?.hidden?"":safe(x?.image||rosterPortrait(x?.name,p.roster||{}));
 const silhouette='<svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path d="M150 18C108 18 92 59 95 102L106 156 65 173Q17 202 10 398H290Q283 202 235 173L194 156 205 102C208 59 192 18 150 18Z" fill="#0a0b0e" stroke="#ffffff38" stroke-width="2"/></svg>';
 const photo=(x,alt="")=>{if(!x||x.hidden)return "";const a=portraitAttributes(x.name,p.roster||{},x.image).map(safe).filter(Boolean);return a.length?'<img src="'+e(a[0])+'" alt="'+e(alt)+'" data-candidates="'+e(JSON.stringify(a.slice(1)))+'" onerror="portraitError(this)">':""};
 const person=(x,cl="",title="")=>{const name=x?.hidden?L("Mystery Superstar"):x?.name==="TBD"?L("TBD"):x?.name||L("TBD");const members=rlTeamMembers(x,title);if(members.length===2)return '<div class="tv-person tv-team '+cl+'"><div class="tv-figure tv-team-figures">'+members.map(n=>'<div class="tv-team-member"><div class="tv-team-portrait">'+silhouette+photo({name:n},n)+'</div><span class="tv-team-member-name">'+e(n)+'</span></div>').join("")+'</div><div class="tv-name">'+e(name)+'</div></div>';return '<div class="tv-person '+cl+(x?.pending?" tv-pending-person":"")+'"><div class="tv-figure">'+silhouette+(x?.pending?"":photo(x))+(x?.hidden||x?.pending?'<b class="tv-question">?</b>':"")+'</div><div class="tv-name">'+e(name)+'</div></div>'};
 const style='style="--tv-a:'+ac+';--tv-bg:'+bg+';--tv-hi:'+hi+'"';
 const rl=theme===RINGSIDE_THEME;
 const logo=rl?'<div class="tv-logo rl-logo"><img class="rl-wordmark" src="'+RINGSIDE_LOGO+'" alt="Ringside Live">'+(event!==RINGSIDE_THEME?'<strong>'+e(event)+'</strong>':'')+'</div>':'<div class="tv-logo"><small>'+e(L("FOGGYStreams Presents"))+'</small><strong>'+e(event)+'</strong><span>'+e(L("WWE 2K26"))+'</span></div>';
 const start=(label,cls="")=>'<div class="tv '+cls+(rl?" rl-tv":"")+(nye?" rl-nye":"")+'" '+style+'><div class="tv-bg"></div><div class="tv-lines"></div><div class="tv-top"><b>'+e(L(label))+'</b><span>'+e(rl?(c.labels?.["FOGGYStreams / WWE 2K26"]??"RINGSIDE LIVE • FOGGYSTREAMS"):L("FOGGYStreams / WWE 2K26"))+'</span></div>';
 const end='<div class="tv-footer"><span>'+e(L("FOGGYStreams"))+'</span>'+(demo?'<span>Demonstration</span>':'')+'</div></div>';
 const meta=[m.format,m.type!=="Normal"?m.type:"",m.notes].filter(Boolean).join(" • ")||"Singles Match";
 if(mode==="intro"){const i=introConfig(c),preview=scene==="preview",seconds=i.duration;if(!preview&&p.introEnd&&Date.now()>=p.introEnd)return "";return '<div class="show-intro '+(i.motion==="Reduced"?"reduced":"")+(rl?" rl-intro":"")+(nye?" rl-nye":"")+'" data-intro-end="'+(Number(p.introEnd)||0)+'" style="--intro-time:'+seconds+'s;--tv-a:'+ac+';--tv-bg:'+bg+';--tv-hi:'+hi+'">'+(i.image?'<img class="intro-art" src="'+e(i.image)+'" onerror="this.hidden=true">':"")+'<div class="intro-beams"></div><div class="intro-sweep"></div><div class="intro-copy">'+(rl&&(i.presenter==="FOGGYStreams Presents"||!i.presenter)?"":'<div class="intro-presenter">'+e(i.presenter)+'</div>')+'<div class="intro-event">'+(rl?'<img class="rl-intro-logo" src="'+RINGSIDE_LOGO+'" alt="Ringside Live">'+(event!==RINGSIDE_THEME?'<div class="rl-intro-event">'+e(event)+'</div>':''):e(event))+'</div><div class="intro-tagline">'+e(nye?"":i.tagline)+'</div></div><div class="intro-footer">'+e(i.footer)+'</div></div>'}

 const compactBrand=rl?'<img class="tv-compact-logo" src="'+RINGSIDE_LOGO+'" alt="Ringside Live">':'<span class="tv-compact-brand">'+e(event)+'</span>';
 const matchCard=(match,label,sequence=null)=>{
  const people=sequence?rlRundownPeople(match,p):(match.people||[]),cnt=people.length;
  const group=/tag|on [234]/i.test(match.format||"")&&!/triple|4-way|handicap|1 on/i.test(match.format||"")&&cnt%2===0,versus=cnt===2||group,grid=cnt>=5&&!group;
  const title=match.headline||match.title||L("Featured Match"), detail=match.strap||[match.format,match.type!=="Normal"?match.type:"",match.notes].filter(Boolean).join(" • ")||L("Singles Match");
  const status=match.winner?L("Complete"):match.main?L("Main Event"):match.rlWorldSlot&&match.people.length<2?"Awaiting Qualifiers":"";
  const belt=rlBeltImage(match.title,e,"tv-card-belt");
  return start(label,"tv-match-show"+(belt?" tv-has-belt":"")+(sequence?" tv-rundown":"")+(introConfig(c).motion==="Reduced"?" tv-motion-reduced":""))+
  '<div class="tv-card-heading">'+compactBrand+'<small>'+e(event)+'</small><h1>'+e(title)+'</h1>'+belt+'</div>'+
  '<div class="tv-portraits '+(versus?"opposed ":"")+(grid?"multi-grid ":"")+'n'+Math.min(8,cnt)+'" style="--count:'+Math.max(1,Math.min(8,cnt))+'">'+people.slice(0,8).map((x,i)=>'<div class="tv-card-entrant" style="--entry-delay:'+(i*65)+'ms">'+person(x,(i<cnt/2?"left":"right")+(x.eliminated?" eliminated":""),match.title)+'</div>').join("")+'</div>'+
  (versus?'<div class="tv-versus">VS</div>':"")+
  '<div class="tv-match-meta">'+e(detail)+'</div>'+
  (sequence?'<div class="tv-rundown-progress"><b>MATCH '+String((sequence.matchIndex??sequence.index)+1).padStart(2,"0")+' / '+String(sequence.matchTotal??sequence.total).padStart(2,"0")+'</b><div>'+Array.from({length:sequence.total},(_,i)=>'<i class="'+(i<=sequence.index?"filled":"")+'"></i>').join("")+'</div><span>'+e(sequence.remaining?((status?status+" • ":"")+sequence.remaining+" Remaining"):status||L("Scheduled"))+'</span></div>':"")+
  '<div class="tv-card-wipe" aria-hidden="true"></div>'+end;
 };
 if(mode==="match-card"||mode==="up-next"){if(mode==="up-next"){const n=rlNextGraphicMatch(p);if(!n)return start("Coming Up Next")+logo+'<div class="tv-empty">'+e(L("Match To Be Announced"))+'</div>'+end;m=n;}return matchCard(m,mode==="up-next"?"Coming Up Next":m.winner?"Match Complete":m.main?"Main Event":"Match Card");}
 if(mode==="elimination"){const a=m.people||[],active=a.filter(x=>!x.eliminated),out=a.length-active.length,last=m.eliminations?.at(-1);return '<div class="tv-elim'+(nye?' rl-nye':'')+'" '+style+'><div class="tv-elim-header">'+(rl?'<img class="rl-inline-mark" src="'+RINGSIDE_MARK+'" alt="RL">':'')+'<b>'+e(m.headline||m.title||m.type||"Elimination Match")+'</b><span>'+active.length+(a.some(x=>rlTeamMembers(x,m.title).length===2)?' Active Teams / ':' Active / ')+out+' Eliminated</span></div><div class="tv-elim-entrants">'+a.map(x=>'<div class="tv-elim-chip '+(x.eliminated?"out":"")+'">'+person(x,"",m.title)+'<small>'+e(x.eliminated?L("Eliminated"):L("Active"))+'</small></div>').join("")+'</div>'+(last?'<div class="tv-elim-last">'+e(L("Eliminated"))+': '+e(last.name)+'</div>':"")+'</div>'}
 if(mode==="match-result"||mode==="championship"||mode==="mystery-reveal"){let name=mode==="championship"?(String(p.title?.holder||"").trim().toLowerCase()==="vacant"?"Vacant":String(p.title?.holder||"").trim()||"Vacant"):mode==="mystery-reveal"?p.reveal?.name||"Mystery Superstar":m.winner||"Result Pending";let subject=mode==="mystery-reveal"?p.reveal||{name,hidden:true}:mode==="match-result"?m.people?.find(x=>!x.hidden&&x.name===name)||{name}:{name,image:p.title?.image||"",members:p.title?.members};let heading=mode==="championship"?(name==="Vacant"?"Vacant":"Champion"):mode==="mystery-reveal"?(subject.hidden?"Who Will It Be?":"Surprise Entrant"):"Winner";let strap=mode==="championship"?p.title?.name||s.championship:mode==="mystery-reveal"?"Mystery Superstar Reveal":m.title||m.type||"Match Result";const belt=mode==="mystery-reveal"?"":rlBeltImage(mode==="championship"?strap:m.title,e,mode==="championship"&&name==="Vacant"?"tv-belt-large":"tv-belt-result");const vacant=mode==="championship"&&name==="Vacant";return start(mode==="match-result"?"Official Result":mode==="championship"?"Championship Spotlight":"Mystery Superstar","tv-result"+(vacant?" tv-vacant":"")+(belt?" tv-has-belt":""))+ '<div class="tv-feature">'+(vacant?(belt?'<div class="tv-belt-feature">'+belt+'<div class="tv-belt-fallback">CHAMPIONSHIP</div></div>':'<div class="tv-vacant-emblem"><img src="'+RINGSIDE_MARK+'" alt="RL"><span>CHAMPIONSHIP</span></div>'):person(subject,"",mode==="championship"?strap:m.title))+'</div><div class="tv-feature-copy">'+logo+(vacant?"":'<div class="tv-feature-tag">'+e(mode==="match-result"&&m.resultHeadline?m.resultHeadline:L(heading))+'</div>')+'<h1>'+e(L(name))+'</h1><div class="tv-feature-strap">'+e(mode==="match-result"&&m.resultStrap?m.resultStrap:L(strap))+'</div>'+(mode==="match-result"&&m.method?'<p>'+e(L("Victory By"))+' '+e(m.method)+'</p>':"")+(!vacant?belt:"")+'</div>'+end}


 if(mode==="promo"){
  const q=p.promo;if(!rlPromoReady(q))return "";
  const manager=q.kind==="General Manager Announcement",textSize=q.text.length>245?" tv-promo-long":q.text.length>160?" tv-promo-medium":"";
  return start(q.kind,"tv-promo"+textSize)+'<div class="tv-promo-art">'+(manager?'<div class="tv-promo-gm"><img src="'+RINGSIDE_LOGO+'" alt="Ringside Live"><span>GENERAL MANAGER</span></div>':person({name:q.speaker,members:q.members},"",q.championship))+'</div><div class="tv-promo-copy"><div class="tv-promo-brand">'+compactBrand+'<small>'+e(event)+'</small></div><div class="tv-promo-speaker">'+e(q.speaker)+'</div><h1>'+e(q.headline)+'</h1>'+(q.subtitle?'<div class="tv-promo-subtitle">'+e(nye&&q.subtitle==="New Year's Eve Special"?RL_NYD_LABEL:q.subtitle)+'</div>':"")+(q.championship?'<div class="tv-promo-champion">'+e(q.championship)+' • '+e(L("Champion"))+'</div>':"")+'<div class="tv-promo-dialogue">'+e(q.text)+'</div><div class="tv-promo-page"><span>SIMULATED SEGMENT</span><b>'+String(q.page+1).padStart(2,"0")+' / '+String(q.total).padStart(2,"0")+'</b></div></div>'+end;
 }
 if(mode==="event-card"){
  const entries=rlRundownEntries(p),list=entries.map(x=>x.match);if(!list.length)return "";
  const index=Number.isInteger(s.rundownIndex)?Math.max(-1,Math.min(list.length-1,s.rundownIndex)):0;
  const finished=(p.matches||[]).some(m=>m.winner),heading=finished?"Still To Come In This Event":"Tonight’s Match Card";
  if(index<0)return start(heading,"tv-rundown-opening"+(introConfig(c).motion==="Reduced"?" tv-motion-reduced":""))+'<div class="tv-rundown-open-copy">'+(rl?'<img src="'+RINGSIDE_LOGO+'" alt="Ringside Live">':"")+'<small>'+e(event)+'</small><h1>'+e(L(heading))+'</h1><span>'+list.length+' MATCHES'+(finished?' REMAINING':'')+'</span></div><div class="tv-card-wipe" aria-hidden="true"></div>'+end;
  return matchCard(list[index],rlRundownLabel(p,entries[index]),{index,total:list.length,matchIndex:entries[index].index,matchTotal:(p.matches||[]).length,remaining:finished?list.length:0});
 }
 if(mode==="tournament"){
  const br=p.bracket||[],r=br.length,first=br[0]||[];
  if(!r)return start("Tournament Bracket")+logo+'<div class="tv-empty">'+e(L("Tournament To Be Announced"))+'</div>'+end;
  const eight=first.length>=4,final=br[r-1]?.[0]||{people:[{name:"TBD"},{name:"TBD"}]};
  const node=(match,position,slot,label)=>{
   const people=(match?.people||[]).slice(0,2);
   while(people.length<2)people.push({name:"TBD"});
   const entrants=people.map(person=>{
    const item=person||{name:"TBD"},name=item.hidden?L("Mystery Superstar"):item.name||"TBD";
    const pending=name==="TBD",winner=!!match?.winner&&match.winner.name===item.name&&!item.hidden;
    const sources=item.hidden?[]:portraitAttributes(item.name,p.roster||{},item.image).map(safe).filter(Boolean);
    const image=sources.length?'<img src="'+e(sources[0])+'" alt="" data-candidates="'+e(JSON.stringify(sources.slice(1)))+'" onerror="portraitError(this)">':"";
    const initials=pending||item.hidden?"?":name.split(/\s+/).map(x=>x[0]).join("").slice(0,2).toUpperCase();
    return '<div class="tv-bracket-entrant'+(winner?" is-winner":"")+(pending?" is-pending":"")+'"><span class="tv-bracket-avatar">'+image+'<i>'+e(initials)+'</i></span><b>'+e(name)+'</b>'+(winner?'<small>ADVANCES</small>':"")+'</div>';
   }).join("");
   return '<article class="tv-bracket-match '+position+'" style="--slot:'+slot+'%"><div class="tv-bracket-match-tag">'+e(label)+'</div><div class="tv-bracket-card">'+entrants+'</div></article>';
  };
  const labels=eight?
   '<div class="tv-bracket-label qf-left">QUARTER-FINALS</div><div class="tv-bracket-label sf-left">SEMI-FINALS</div><div class="tv-bracket-label final-label">FINAL</div><div class="tv-bracket-label sf-right">SEMI-FINALS</div><div class="tv-bracket-label qf-right">QUARTER-FINALS</div>':
   '<div class="tv-bracket-label sf-left">SEMI-FINALS</div><div class="tv-bracket-label final-label">FINAL</div><div class="tv-bracket-label sf-right">SEMI-FINALS</div>';
  const wires=eight?
   '<path class="tv-bracket-wire" d="M180 200 H192.5 V400 H205 M180 600 H192.5 V400"/><path class="tv-bracket-wire" d="M385 400 H400"/><path class="tv-bracket-wire" d="M820 200 H807.5 V400 H795 M820 600 H807.5 V400"/><path class="tv-bracket-wire" d="M615 400 H600"/>':
   '<path class="tv-bracket-wire" d="M385 400 H400"/><path class="tv-bracket-wire" d="M615 400 H600"/>';
  let matches="";
  if(eight){
   matches+=node(br[0]?.[0],"qf-left",25,"MATCH 01")+node(br[0]?.[1],"qf-left",75,"MATCH 02");
   matches+=node(br[1]?.[0],"sf-left",50,"SEMI 01");
   matches+=node(final,"final",50,"CHAMPIONSHIP FINAL");
   matches+=node(br[1]?.[1],"sf-right",50,"SEMI 02");
   matches+=node(br[0]?.[2],"qf-right",25,"MATCH 03")+node(br[0]?.[3],"qf-right",75,"MATCH 04");
  }else{
   matches+=node(br[0]?.[0],"sf-left",50,"SEMI 01");
   matches+=node(final,"final",50,"CHAMPIONSHIP FINAL");
   matches+=node(br[0]?.[1],"sf-right",50,"SEMI 02");
  }
  const champion=final.winner?'<div class="tv-bracket-champion"><small>'+e(/king of the ring/i.test(p.tournamentName||"")?"KING OF THE RING":"TOURNAMENT WINNER")+'<strong>'+e(final.winner.name)+'</strong></div>':"";
  const tournamentTitle=String(p.tournamentName||"").replace(/\s+(?:Tournament|Bracket)$/i,"").trim();const tournamentBelt=rlBeltImage(tournamentTitle,e,"tv-bracket-belt");
  return start("Tournament Bracket","tv-bracket-show"+(tournamentBelt?" tv-has-belt":""))+'<div class="tv-bracket-logo">'+compactBrand+'<small>'+e(event)+'</small><h2>'+e(p.tournamentName||"Championship Tournament")+'</h2>'+tournamentBelt+'</div><div class="tv-bracket-board '+(eight?"eight":"four")+'"><svg class="tv-bracket-wires" viewBox="0 0 1000 800" preserveAspectRatio="none" aria-hidden="true">'+wires+'</svg>'+labels+matches+champion+'</div>'+end;
 }
 if(mode==="royal-rumble"){
 const {active,out,entered,total,best,leaders,winner}=rumbleBroadcastStats(p),n=p.rumbleNotice;const leaderText=leaders.length>2?leaders.length+" "+L("Tied"):leaders.map(x=>x.name).join(" / ");
 const notice=winner?{kind:"Winner",name:winner.name,number:winner.number,until:Infinity}:n;
 return '<div class="tv-rumble" '+style+'><div class="tv-rumble-note" data-expiry="'+(notice?.until===Infinity?"0":Number(notice?.until)||0)+'" '+(!notice||notice.until<Date.now()?"hidden":"")+'>'+ (notice?'<b>'+e(L(notice.kind))+(notice.number?' #'+notice.number:"")+'</b><strong>'+e(notice.name)+'</strong>'+(notice.by?'<span>'+e(L("Eliminated By"))+' '+e(notice.by)+'</span>':""):"")+'</div><div class="tv-rumble-bar"><div class="tv-rumble-brand">'+(rl?'<img class="rl-inline-mark" src="'+RINGSIDE_MARK+'" alt="RL"> ':'')+e(p.rumbleName||L("Royal Rumble"))+'</div><div><small>'+e(L("Entrants"))+'</small><b>' +entered+(total?' / '+total:'')+'</b></div><div><small>'+e(L("Active"))+'</small><b>'+active.length+'</b></div><div><small>'+e(L("Eliminated"))+'</small><b>'+out+'</b></div><div class="tv-rumble-leader"><small>'+e(L("Most Eliminations"))+'</small><b class="tv-rumble-leader-name">'+e(leaderText||L("No Credit Yet"))+'</b>'+(best?'<span class="tv-rumble-leader-count">'+best+' '+e(L("Eliminations"))+'</span>':'')+'</div>'+(p.rumbleCountdownEnd>Date.now()?'<div><small>'+e(L("Countdown"))+'</small><b id="tv-rc" data-end="'+Number(p.rumbleCountdownEnd)+'">--</b></div>':"")+'</div></div>';
 }
 return proGraphic(mode,s,frame,e);
}
