"use strict";
const RL_REMOTE_VERSION=1;
function rlRemoteCommand(packet){if(!packet||packet.v!==1||packet.type!=="command"||typeof packet.id!=="string"||!/^[a-zA-Z0-9-]{1,80}$/.test(packet.id))return null;const a=packet.action,p=packet.args||{};if(["tracker","clear","cue","replay-save","replay-return","replay-start"].includes(a))return {id:packet.id,action:a,args:{}};if(a==="replay-play"&&typeof p.clip==="string"&&p.clip.length<=100)return {id:packet.id,action:a,args:{clip:p.clip}};if(a==="credit"&&typeof p.event==="string"&&p.event.length<=250&&typeof p.wrestler==="string"&&p.wrestler.length<=150)return {id:packet.id,action:a,args:{event:p.event,wrestler:p.wrestler}};return null}
function rlRemoteEvent(x){return JSON.stringify([x.name,x.entryNumber??null,x.eliminatedAt??null,x.eliminationOrder??null])}
function rlRemoteCreditTarget(list,event,wrestler){const i=list.findIndex(x=>x.status==="Eliminated"&&rlRemoteEvent(x)===event&&(!x.eliminatedBy||x.eliminationCreditEstimated)),j=list.findIndex(x=>x.name===wrestler&&x.status!=="Waiting");if(i<0||j<0||i===j)throw Error("Credit is no longer pending, or wrestler is unavailable. Refresh the remote state.");return {i,j}}
function rlRemotePeer({onStatus,onChannel}){let peer=null,channel=null,epoch=0;function close(){epoch++;if(channel){channel.onclose=null;channel.close()}peer?.close();channel=null;peer=null;onStatus("Disconnected");onChannel(null)}
function attach(c,p){if(peer!==p){c.close();return}channel=c;c.onopen=()=>{if(channel===c){onStatus("Paired");onChannel(c)}};c.onclose=()=>{if(channel===c){channel=null;onStatus("Disconnected");onChannel(null)}};c.onerror=()=>onStatus("Connection error");if(c.readyState==="open")c.onopen()}
function create(){close();const p=new RTCPeerConnection({iceServers:[{urls:"stun:stun.l.google.com:19302"}]});peer=p;p.onconnectionstatechange=()=>{if(peer===p&&["failed","closed","disconnected"].includes(p.connectionState))onStatus("Connection "+p.connectionState+" — reconnect if needed")};return p}
async function local(p,description){const token=epoch;await p.setLocalDescription(description);if(p.iceGatheringState!=="complete")await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{p.removeEventListener("icegatheringstatechange",check);reject(Error("Pairing address collection timed out"))},15000);function check(){if(p.iceGatheringState==="complete"){clearTimeout(timer);p.removeEventListener("icegatheringstatechange",check);resolve()}}p.addEventListener("icegatheringstatechange",check);check()});if(token!==epoch||p!==peer)throw Error("Pairing cancelled");if(!p.localDescription.sdp.includes("a=candidate:"))throw Error("No local network candidates. Check browser network permissions.");return JSON.stringify({v:1,type:p.localDescription.type,sdp:p.localDescription.sdp})}
function parse(raw,type){if(typeof raw!=="string"||raw.length>60000)throw Error("Invalid pairing text");let x;try{x=JSON.parse(raw)}catch{throw Error("Paste the generated pairing text, or use the quick pairing code.")}if(x.v!==1||x.type!==type||typeof x.sdp!=="string")throw Error("Use the matching Ringside Live pairing text.");return {type:x.type,sdp:x.sdp}}
return {close,offer:async()=>{const p=create();attach(p.createDataChannel("ringside-remote-v1"),p);return local(p,await p.createOffer())},answer:async raw=>{const desc=parse(raw,"offer"),p=create();p.ondatachannel=e=>attach(e.channel,p);await p.setRemoteDescription(desc);return local(p,await p.createAnswer())},finish:async raw=>{if(!peer)throw Error("Create the PC offer first.");await peer.setRemoteDescription(parse(raw,"answer"))}}}

// PeerServer handles signaling only. Match data is sent only after PC approval.
function rlPairCode(raw){const code=String(raw||"").toUpperCase().replace(/[\s-]/g,"");return /^[A-F0-9]{12}$/.test(code)?code:""}
function rlPairPeerId(code){return "ringside-live-"+rlPairCode(code).toLowerCase()}
function rlPairHex(bytes){return Array.from(crypto.getRandomValues(new Uint8Array(bytes)),n=>n.toString(16).padStart(2,"0")).join("").toUpperCase()}
function rlPairVerify(raw){return typeof raw==="string"&&/^[0-9A-F]{6}$/.test(raw)}
const rlPairLibraries=new Map();
function rlPairLibrary(url,check){if(check())return Promise.resolve();if(rlPairLibraries.has(url))return rlPairLibraries.get(url);const task=new Promise((resolve,reject)=>{const script=document.createElement("script"),timer=setTimeout(()=>{script.remove();reject(Error("Pairing library did not load. Try manual pairing."))},12000);script.src=url;script.onload=()=>{clearTimeout(timer);check()?resolve():reject(Error("Pairing library unavailable"))};script.onerror=()=>{clearTimeout(timer);reject(Error("Pairing library unavailable. Try manual pairing."))};document.head.append(script)});rlPairLibraries.set(url,task);task.catch(()=>rlPairLibraries.delete(url));return task}
function rlPairAdapter(conn){return {get readyState(){return conn.open?"open":"closed"},onmessage:null,onclose:null,send(data){if(!conn.open)throw Error("Phone disconnected");conn.send(data)},close(){conn.close()}}}

const RL_PUBLIC_ICE=[{urls:"stun:stun.l.google.com:19302"},{urls:["turn:eu-0.turn.peerjs.com:3478","turn:us-0.turn.peerjs.com:3478","turn:eu-0.turn.peerjs.com:3478?transport=tcp","turn:us-0.turn.peerjs.com:3478?transport=tcp"],username:"peerjs",credential:"peerjsp"}];
function rlTurnConfig(raw){if(raw==null||raw===""||Array.isArray(raw)&&!raw.length)return [];if(typeof raw==="string"){if(raw.length>6000)throw Error("TURN settings too long");try{raw=JSON.parse(raw)}catch{throw Error("Paste the ICE server JSON from your TURN provider")}}const list=Array.isArray(raw)?raw:raw?.iceServers;if(!Array.isArray(list)||!list.length||list.length>8)throw Error("Expected an ICE server array");const clean=list.map(x=>{const urls=Array.isArray(x?.urls)?x.urls:[x?.urls];if(!urls.length||urls.length>6||urls.some(u=>typeof u!=="string"||u.length>220||!/^(?:stun|stuns|turn|turns):[a-z0-9.-]+(?::[0-9]{1,5})?(?:\?transport=(?:udp|tcp))?$/i.test(u)))throw Error("Invalid ICE server address");const o={urls:urls.length===1?urls[0]:urls};if(urls.some(u=>/^turns?:/i.test(u))){if(typeof x.username!=="string"||!x.username||x.username.length>300||typeof x.credential!=="string"||!x.credential||x.credential.length>300)throw Error("TURN requires a username and credential");o.username=x.username;o.credential=x.credential}return o});if(!clean.some(x=>[].concat(x.urls).some(u=>/^turns?:/i.test(u))))throw Error("At least one TURN server required");return clean}
function rlPairSettings(s={}){return {relay:s.relay===true,ice:rlTurnConfig(s.ice||"")}}
function rlPeerOptions(s={}){const o={secure:true,debug:0},cfg=rlPairSettings(s);if(cfg.relay||cfg.ice.length)o.config={iceServers:cfg.ice.length?cfg.ice:RL_PUBLIC_ICE,iceTransportPolicy:cfg.relay?"relay":"all",sdpSemantics:"unified-plan"};return o}
function rlPairFragment(code,settings={}){const s=rlPairSettings(settings);return "pair="+rlPairCode(code)+(s.relay?"&relay=1":"")+(s.ice.length?"&ice="+encodeURIComponent(JSON.stringify(s.ice)):"")}
function rlReadPairFragment(raw){const p=Object.fromEntries(String(raw||"").replace(/^#/,"").split("&").filter(Boolean).map(x=>{const i=x.indexOf("=");return [x.slice(0,i),decodeURIComponent(x.slice(i+1))]}));return {code:rlPairCode(p.pair),settings:rlPairSettings({relay:p.relay==="1",ice:rlTurnConfig(p.ice||"")})}}
function rlIceSummary(rtc){if(!rtc)return "Waiting for transport";const count={host:0,srflx:0,relay:0,prflx:0};for(const m of (rtc.localDescription?.sdp||"").matchAll(/\btyp (host|srflx|relay|prflx)\b/g))count[m[1]]++;return "ICE "+(rtc.iceConnectionState||"new")+" • "+(rtc.iceGatheringState||"new")+" • local "+count.host+" / public "+count.srflx+" / relay "+count.relay}

function rlQuickPair({base,onStatus,onChannel,onOffer=()=>{},onApproval=()=>{},onDiagnostic=()=>{},PeerClass=null}){let peer=null,conn=null,adapter=null,epoch=0,expiry=null,deadline=null,diagnosticTimer=null,proof="",role="",settings={};
function reset(){epoch++;clearTimeout(expiry);clearTimeout(deadline);clearInterval(diagnosticTimer);expiry=deadline=diagnosticTimer=null;const c=conn,p=peer;conn=peer=adapter=null;proof="";role="";if(c)c.close();if(p)p.destroy();onApproval("");onOffer("");onChannel(null)}
function fail(message){const detail=conn?.peerConnection?rlIceSummary(conn.peerConnection):"";reset();if(detail)onDiagnostic(detail);onStatus(message)}
function finish(c){clearTimeout(expiry);clearTimeout(deadline);expiry=deadline=null;onApproval("");onOffer("");adapter=rlPairAdapter(c);onChannel(adapter);onStatus("Paired")}
function watch(c,token){const report=()=>{if(token!==epoch||conn!==c)return;const rtc=c.peerConnection;onDiagnostic((settings.relay?"Relay only":"Automatic")+" • "+rlIceSummary(rtc));if(adapter&&rtc?.getStats)rtc.getStats().then(stats=>{if(token!==epoch||conn!==c)return;let selected;for(const x of stats.values())if(x.type==="transport"&&x.selectedCandidatePairId)selected=stats.get(x.selectedCandidatePairId);if(!selected)for(const x of stats.values())if(x.type==="candidate-pair"&&x.nominated&&x.state==="succeeded")selected=x;if(selected)onDiagnostic("Connected via "+(stats.get(selected.localCandidateId)?.candidateType||"unknown")+" ↔ "+(stats.get(selected.remoteCandidateId)?.candidateType||"unknown"))}).catch(()=>{})};clearInterval(diagnosticTimer);diagnosticTimer=setInterval(report,1000);report();const rtc=c.peerConnection;if(rtc?.addEventListener){rtc.addEventListener("iceconnectionstatechange",()=>{if(token!==epoch||conn!==c||adapter||proof)return;const ice=rtc.iceConnectionState;if(ice==="checking")onStatus("Establishing network path to "+(role==="host"?"phone":"PC")+"…");if(ice==="failed")fail("Network path failed (ICE). Check local network isolation, firewall or browser WebRTC settings.");if(ice==="connected"||ice==="completed")onStatus("Network path established; opening secure data channel…")})}c.on("close",()=>{if(token===epoch&&conn===c)fail("Phone disconnected. Pair again if needed.")});c.on("error",e=>{if(token===epoch&&conn===c)fail(e.message||"Pairing connection failed")});c.on("data",data=>{if(token!==epoch||conn!==c)return;if(adapter){if(typeof data==="string")adapter.onmessage?.({data});return}if(role==="host"&&data?.type==="hello"&&data.v===1&&rlPairVerify(data.verify)&&!proof){proof=data.verify;timeStage(token,90000,"Phone approval timed out. Pair again and approve the matching code here.");onApproval(proof);onStatus("Compare the verification code on your phone, then approve.");return}if(role==="phone"&&data?.type==="approved"&&data.v===1&&data.verify===proof){finish(c);return}if(data?.type==="rejected"){fail("Pairing declined on PC");return}if(typeof data==="string"||data?.type!=="hello")fail("Unexpected pairing message")})}
function timeStage(token,ms,message){
  clearTimeout(deadline);
  deadline=setTimeout(()=>{if(token===epoch&&!adapter)fail(message)},ms);
}
function pairError(e){
  if(e?.type==="peer-unavailable")return "PC pairing code not found. Keep the control room open and create a fresh code.";
  if(["network","server-error","socket-error","socket-closed","disconnected"].includes(e?.type))return "Lost contact with the pairing service. Check your internet connection and try again.";
  if(e?.type==="webrtc")return "Could not open a direct phone-to-PC connection. Check that both devices are on the same local network (Ethernet or Wi-Fi).";
  if(e?.type==="unavailable-id")return "Could not reserve this pairing code. Create a new one.";
  return e?.message||"Pairing service unavailable. Try again.";
}
async function start(kind,raw,config={}){
  reset();
  const token=epoch;
  try{settings=rlPairSettings(config)}catch(err){fail(err.message);return}
  onDiagnostic(settings.relay?"Relay-only pairing":"Automatic pairing");
  role=kind;
  const code=kind==="host"?rlPairHex(6):rlPairCode(raw);
  if(!code){fail("Enter the 12-character PC pairing code.");return}
  onStatus("Connecting to pairing service…");
  try{
    if(!PeerClass)await rlPairLibrary(new URL("vendor/peerjs.min.js?v=3",base).href,()=>typeof window.Peer==="function");
    if(token!==epoch)return;
    const PeerCtor=PeerClass||window.Peer;
    const options=rlPeerOptions(settings);
    const p=kind==="host"?new PeerCtor(rlPairPeerId(code),options):new PeerCtor(options);
    peer=p;
    timeStage(token,30000,"Pairing service did not respond. Check your internet connection and try again.");
    p.on("error",e=>{if(token===epoch&&!adapter)fail(pairError(e))});
    p.on("open",()=>{
      if(token!==epoch)return;
      clearTimeout(deadline);deadline=null;
      if(kind==="host"){
        onOffer(code);onStatus("Scan QR or enter the code on your phone.");
        expiry=setTimeout(()=>{if(token===epoch&&!adapter)fail("Pairing code expired. Create a new code.")},180000);
        return;
      }
      onStatus("Connecting directly to your PC…");
      timeStage(token,30000,"Could not connect directly to your PC. Keep the control room open and check that both devices are on the same local network (Ethernet or Wi-Fi).");
      try{
        const c=p.connect(rlPairPeerId(code),{reliable:true,serialization:"json"});
        conn=c;watch(c,token);
        const verify=()=>{
          if(token!==epoch||conn!==c||proof)return;
          proof=rlPairHex(3);
          timeStage(token,90000,"No approval received from the PC. Pair again and approve the matching code on your PC.");
          onStatus("Verification code: "+proof+" — approve the same code on your PC.");
          try{c.send({v:1,type:"hello",verify:proof})}catch{fail("Direct connection dropped before verification. Pair again.")}
        };
        c.on("open",verify);
        if(c.open)verify();
      }catch(e){if(token===epoch)fail(pairError(e))}
    });
    p.on("connection",c=>{
      if(token!==epoch||kind!=="host"||conn||adapter){c.close();return}
      clearTimeout(expiry);expiry=null;
      conn=c;watch(c,token);
      onStatus("Phone found. Waiting for its verification code…");
      timeStage(token,30000,"No verification code arrived from the phone. Keep both screens open and pair again.");
    });
  }catch(e){if(token===epoch)fail(pairError(e))}
}
return {host:config=>start("host",null,config),phone:(code,config)=>start("phone",code,config),approve:()=>{if(role!=="host"||!conn?.open||!proof||adapter)return false;conn.send({v:1,type:"approved",verify:proof});finish(conn);return true},close:()=>{reset();onStatus("Disconnected")}}}

function mountRingsideRemoteHost({host,getState,command}){const panel=document.createElement("details");panel.innerHTML='<summary>Android Remote — Pair Phone</summary><p>Keep this control room open. If automatic pairing fails, create a Relay Pairing QR to bypass direct network restrictions.</p><p><a href="remote/" target="_blank" rel="noopener">Open Ringside Live Remote</a></p><button type="button" class="primary" data-r="quick">Create Pairing Code / QR</button><button type="button" data-r="relay">Create Relay Pairing QR</button><details><summary>Optional Private TURN Server</summary><p>Only needed if the public relay fails. Paste your own ICE server JSON; the private QR transfers it to your phone. Do not share the QR.</p><textarea rows="3" autocomplete="off" data-r="turn" placeholder="ICE server JSON"></textarea></details><div data-r="quick-box" hidden><p>Scan with your Android camera, or enter this code in the installed app. For relay pairing, scan the QR or select relay mode on the phone:</p><strong data-r="code" style="font-size:22px;letter-spacing:2px"></strong><div data-r="qr" style="margin:12px 0"></div><p><a data-r="link" href="remote/" target="_blank" rel="noopener">Open pairing link</a></p></div><button type="button" class="primary" data-r="approve" hidden>Approve Phone</button><details><summary>Manual Pairing (Fallback)</summary><button type="button" data-r="offer">Create PC Offer</button><label>PC Offer<textarea readonly rows="2" data-r="out"></textarea></label><button type="button" data-r="copy">Copy Offer</button><label>Phone Answer<textarea rows="2" data-r="in"></textarea></label><button type="button" data-r="finish">Complete Pairing</button></details><button type="button" data-r="close">Disconnect Phone</button><p role="status" data-r="status">Not paired.</p><p data-r="diagnostic" style="font-size:12px">Remote v1.2.0 • No connection attempted.</p>';host.append(panel);const $=n=>panel.querySelector('[data-r="'+n+'"]');let channel=null,busy=false,seen=new Set();const status=m=>$("status").textContent=m;const send=data=>{if(channel?.readyState==="open")channel.send(JSON.stringify(data))};const publish=()=>{if(channel?.readyState==="open")try{send({v:1,type:"state",state:getState()})}catch(err){status(err.message)}};const bind=c=>{channel=c;seen=new Set();if(!c)return;c.onmessage=async ev=>{if(c!==channel||typeof ev.data!=="string"||ev.data.length>2000)return;let msg;try{msg=rlRemoteCommand(JSON.parse(ev.data))}catch{return}if(!msg||seen.has(msg.id))return;seen.add(msg.id);if(seen.size>200)seen.delete(seen.values().next().value);if(busy){send({v:1,type:"ack",id:msg.id,ok:false,message:"Another command is running"});return}busy=true;try{const result=await command(msg);if(c===channel)send({v:1,type:"ack",id:msg.id,ok:true,message:result||"Applied on PC"})}catch(err){if(c===channel)send({v:1,type:"ack",id:msg.id,ok:false,message:err.message})}finally{busy=false;publish()}};publish()};const peer=rlRemotePeer({onStatus:status,onChannel:bind}),base=new URL("remote/",location.href);let qrEpoch=0,activeSettings={};const fast=rlQuickPair({base,onStatus:status,onChannel:bind,onDiagnostic:m=>$("diagnostic").textContent=m,onOffer:async code=>{const token=++qrEpoch;$("quick-box").hidden=!code;$("code").textContent=code?code.match(/.{1,4}/g).join("-"):"";$("qr").replaceChildren();if(!code)return;const u=new URL(base);u.hash=rlPairFragment(code,activeSettings);$("link").href=u.href;try{await rlPairLibrary(new URL("vendor/qrcode.js",base).href,()=>typeof window.qrcode==="function");if(token!==qrEpoch)return;const q=window.qrcode(0,"M");q.addData(u.href);q.make();$("qr").innerHTML=q.createSvgTag(5,20)}catch(err){if(token===qrEpoch)status("QR unavailable; enter the displayed code instead.")}},onApproval:verify=>{$("approve").hidden=!verify;$("approve").textContent=verify?"Approve Phone — "+verify:"Approve Phone"}});const startQuick=relay=>{try{activeSettings=rlPairSettings({relay,ice:rlTurnConfig($("turn").value.trim())});peer.close();fast.host(activeSettings)}catch(err){status(err.message)}};$("quick").onclick=()=>startQuick(false);$("relay").onclick=()=>startQuick(true);$("approve").onclick=()=>fast.approve();setInterval(publish,1000);$("offer").onclick=async()=>{try{fast.close();$("out").value=await peer.offer();status("PC offer ready. Send it privately to your phone.")}catch(err){status(err.message)}};$("copy").onclick=async()=>{try{await navigator.clipboard.writeText($("out").value);status("Offer copied")}catch{$("out").select();status("Copy the selected offer manually")}};$("finish").onclick=async()=>{try{await peer.finish($("in").value);$("in").value="";$("out").value="";status("Connecting phone…")}catch(err){status(err.message)}};$("close").onclick=()=>{fast.close();peer.close();$("out").value=$("in").value=""};addEventListener("pagehide",()=>{fast.close();peer.close()});return {publish}}
