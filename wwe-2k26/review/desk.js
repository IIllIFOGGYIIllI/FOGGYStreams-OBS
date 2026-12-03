"use strict";
const deskScenes = {entrance:"Superstar Entrance", replay:"Replay", transition:"Broadcast Wipe", statistics:"Match Statistics"};
const rehearsal = location.pathname.endsWith("/rehearsal.html");
function sampleShow(){
 const names=["John Cena","Jeff Hardy","Cody Rhodes","Gunther","The Miz","Randy Orton","CM Punk","Roman Reigns"];
 const people=names.map((name,i)=>({name,hidden:i===7}));
 const singles={people:[people[0],people[1]],type:"Normal",format:"One On One",headline:"Main Event",title:"World Heavyweight Championship",winner:"John Cena",method:"Pinfall",eliminations:[]};
 const eight={people:people.map(x=>({...x})),format:"8-Way",type:"Elimination Match",headline:"Eight-Man Elimination",eliminations:[]};
 const model=productionModel(),bracket=model.bracket(people),rumble=model.rumble(people);model.enter(rumble);model.enter(rumble);
 const draft={brandingVersion:42,event:"Ringside Live",theme:"Ringside Live",matches:[singles,eight],activeIndex:0,roster:{},titles:[{name:singles.title,holder:"John Cena"}],custom:{},bracket,tournamentName:"Ringside Invitational",rumble,rumbleName:"Ringside Rumble"};
 return {productionDraft:draft,productionAir:cueSnapshot(draft,0,"match-card",null,{reveal:people[1]}),goalCurrent:64,chat:[]};
}
function deskGraphic(g,p,style,L,e,photo){
 const m=p.match||{},people=m.people||[],subject=people[m.entranceIndex||0]||{};
 const mark='<img class="desk-mark" src="'+RINGSIDE_MARK+'" alt="">';
 if(g==="transition")return '<div class="desk-wipe" '+style+'><div><img src="'+RINGSIDE_LOGO+'" alt="'+e(p.event)+'"></div></div>';
 if(g==="replay")return '<div class="desk-replay" '+style+'>'+mark+e(L("Replay"))+'</div>';
 if(g==="entrance")return '<div class="desk-entrance" '+style+'>'+mark+'<div><small>'+e(m.strap||L("Making The Entrance"))+'</small><strong>'+e(subject.hidden?L("Mystery Superstar"):subject.name)+'</strong><span>'+e(m.title||p.event)+'</span></div>'+(!subject.hidden?photo(subject):"")+'</div>';
 if(g==="statistics")return '<div class="desk-stat" '+style+'><header>'+mark+'<div><small>'+e(p.event)+'</small><strong>'+e(L("Match Statistics"))+'</strong></div></header><h2>'+e(m.headline||m.type)+'</h2><section>'+[[L("Entrants"),people.length],[L("Active"),people.filter(x=>!x.eliminated).length],[L("Eliminated"),people.filter(x=>x.eliminated).length]].map(([name,value])=>'<div><b>'+value+'</b><span>'+e(name)+'</span></div>').join("")+'</section><footer>'+e(m.winner?m.winner+" • "+(m.method||L("Winner")):m.format||"")+'</footer></div>';
}
if(!rehearsal && !location.search && "serviceWorker" in navigator && location.protocol==="https:")navigator.serviceWorker.register("wwe-sw.js").catch(err=>console.warn("Offline director unavailable",err.message));
