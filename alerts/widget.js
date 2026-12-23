(function(global){
"use strict";
const VERSION="1.0.0";
const clean=v=>typeof v==="string"?v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,"").trim():"";
const first=(...values)=>values.map(clean).find(Boolean)||"";
const count=v=>Number.isFinite(Number(v))&&Number(v)>0?Number(v):null;
function normalize(detail,platform="youtube"){
 const listener=detail?.listener,e=detail?.event;if(typeof listener!=="string"||!e||typeof e!=="object")return null;
 const kind=listener.replace(/-latest$/,"");if(!["follower","subscriber","sponsor","membership","member","superchat","super-chat","supersticker","super-sticker","tip","cheer","raid","giftmembership","membership-gift"].includes(kind)||!listener.endsWith("-latest"))return null;
 const name=first(e.name,e.displayName,e.username,e.user?.displayName,e.user?.name),sender=first(e.sender,e.gifter,e.gifterName);if(!name&&!sender)return null;
 const amount=count(e.amount??e.count),gift=!!(e.gifted||e.bulkGifted||e.isCommunityGift||kind==="giftmembership"||kind==="membership-gift");let title="",line="",who=name||sender;
 switch(kind){
 case "follower":title="New Follower";line="Welcome to FOGGYStreams";break;
 case "subscriber":if(platform==="youtube"){title="New Subscriber";line="Welcome to FOGGYStreams"}else if(gift){title="Gifted Subscription";who=sender||who;line=e.bulkGifted&&amount?amount+" Gifted Subs":name&&sender&&name!==sender?"Gifted a sub to "+name:"Thank you for the gift!"}else{title="New Subscriber";line=amount&&amount>1?amount+" Months":"Thank you for subscribing!"}break;
 case "sponsor":case "membership":case "member":case "giftmembership":case "membership-gift":title=gift?"Gifted Membership":"New Channel Member";if(gift){who=sender||who;line=e.bulkGifted&&amount?amount+" Gifted Memberships":sender&&name&&sender!==name?"Gifted a membership to "+name:"Thank you for the gift!"}else line=first(e.level,e.tier)||"Welcome to the channel!";break;
 case "superchat":case "super-chat":case "supersticker":case "super-sticker":title=kind.includes("sticker")?"Super Sticker":"Super Chat";line=money(e,amount);break;
 case "tip":title="New Tip";line=money(e,amount);break;
 case "cheer":title="Bits Cheer";line=amount?amount+" Bits":"Thank you!";break;
 case "raid":title="Incoming Raid";line=amount?amount+" Viewers":"Welcome Raiders";break;
 }
 // Do not display partial gift-train alerts when StreamElements marks them as already played.
 if(e.playedAsCommunityGift===true&&!e.bulkGifted)return null;
 return {kind,title,name:who,detail:line,message:clean(e.message),id:first(e._id,e.id,e.eventId),listener};
}
function money(e,amount){const formatted=first(e.amountFormatted,e.formattedAmount,e.displayAmount);if(formatted)return formatted;if(amount===null)return "Thank you for your support!";const currency=first(e.currency,e.currencyCode,e.userCurrency?.code);if(/^[A-Z]{3}$/i.test(currency)){try{return new Intl.NumberFormat("en-AU",{style:"currency",currency:currency.toUpperCase()}).format(amount)}catch{}}return amount.toLocaleString("en-AU",{maximumFractionDigits:2})+(currency?" "+currency:"")}
function makeQueue({show,hide,schedule=setTimeout,cancel=clearTimeout,duration=()=>7000,onDrop=()=>{},onError=()=>{}}){let current=null,waiting=[],timer=null,closing=false;function next(){if(current||closing||!waiting.length)return;current=waiting.shift();try{show(current)}catch(err){onError(err);current=null;next();return}timer=schedule(end,duration())}function end(){if(!current||closing)return;cancel(timer);closing=true;try{hide(current)}catch(e){onError(e)}timer=schedule(()=>{current=null;closing=false;timer=null;next()},300)}return {push(event){if(waiting.length>=100){onDrop(event);return false}waiting.push(event);next();return true},skip:end,size:()=>waiting.length+(current?1:0)}}
function mount(doc,win){const stage=doc.getElementById("fog-alert-stage"),card=doc.getElementById("fog-alert");if(!stage||!card)return null;
 const $=id=>doc.getElementById(id),seen=new Set(),diagnostics=[];let fields={theme:"ringside",platform:"youtube",seconds:7,sound:"",volume:35},muted=false,audio=null;
 function log(entry){diagnostics.push({at:new Date().toISOString(),...entry});if(diagnostics.length>50)diagnostics.shift();try{win.dispatchEvent(new CustomEvent("fog-alert-diagnostic",{detail:entry}))}catch{}}
 function fit(){if(card.hidden)return;const name=$("fog-name"),detail=$("fog-detail"),message=$("fog-message");for(const el of [name,detail,message])el.style.fontSize="";const target=stage.clientHeight*.92;if(!target)return;let rounds=0;while(card.scrollHeight>target&&rounds++<24){let changed=false;for(const el of [name,detail,message]){const size=parseFloat(win.getComputedStyle(el).fontSize);if(size>11){el.style.fontSize=Math.max(11,size*.90)+"px";changed=true}}if(!changed)break}if(card.scrollHeight>target)log({status:"layout-warning",message:"Alert exceeds source height. Increase widget dimensions."})}
 const duration=()=>Math.max(3,Math.min(20,Number(fields.seconds)||7))*1000;
 const q=makeQueue({duration,show(a){stage.dataset.theme=["ringside","vice","studio"].includes(fields.theme)?fields.theme:"ringside";card.classList.remove("fog-out");card.hidden=true;$("fog-type").textContent=a.title;$("fog-name").textContent=a.name;$("fog-detail").textContent=a.detail;$("fog-message").textContent=a.message;card.style.setProperty("--duration",duration()/1000+"s");void card.offsetWidth;card.hidden=false;fit();log({status:"displayed",name:a.name,listener:a.listener});if(fields.sound&&!muted){try{audio=new Audio(fields.sound);audio.volume=Math.max(0,Math.min(1,(Number(fields.volume)||0)/100));audio.play().catch(()=>log({status:"audio-blocked"}))}catch{log({status:"audio-error"})}}},hide(){card.classList.add("fog-out");if(audio){audio.pause();audio=null}setTimeout(()=>{if(card.classList.contains("fog-out"))card.hidden=true},280)},onDrop:a=>log({status:"queue-full",listener:a.listener}),onError:e=>log({status:"error",message:String(e.message||e)})});
 function accept(detail){const a=normalize(detail,fields.platform);if(!a)return false;if(a.id){const id=a.listener+":"+a.id;if(seen.has(id))return false;seen.add(id);if(seen.size>500)seen.delete(seen.values().next().value)}log({status:"received",listener:a.listener,name:a.name});return q.push(a)}
 win.addEventListener("onWidgetLoad",ev=>{fields={...fields,...(ev.detail?.fieldData||{})};stage.dataset.theme=fields.theme;log({status:"ready",version:VERSION,platform:fields.platform})});
 win.addEventListener("onEventReceived",ev=>{const d=ev.detail;if(d?.listener==="event:skip"){q.skip();return}if(d?.listener==="alertService:toggleSound"){const v=d.event?.muted;muted=typeof v==="boolean"?v:!muted;if(muted&&audio)audio.pause();return}accept(d)});
 win.addEventListener("resize",fit);if(typeof ResizeObserver==="function")new ResizeObserver(fit).observe(stage);
 return {accept,diagnostics:()=>diagnostics.slice(),skip:q.skip,queueSize:q.size};
}
const api={VERSION,normalize,makeQueue,mount};if(typeof module!=="undefined"&&module.exports)module.exports=api;else{global.FoggyAlert=api;const init=()=>{global.FoggyAlertRuntime=mount(document,global)};if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init()}
})(typeof window!=="undefined"?window:globalThis);
