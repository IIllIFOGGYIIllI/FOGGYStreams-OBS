"use strict";
// Manual WebRTC signalling keeps the pairing exchange between the two operators.
function setupRemote(panel,onCommand){
 const actions={entrance:"Introduce Selected Entrant",statistics:"Match Statistics",replay:"Replay Graphic",transition:"Wipe",clear:"Clear Program"};
 panel.innerHTML='<summary>Pair Remote Controls</summary><p>On the director PC, create an offer and copy it to your phone. On the phone, enter the offer and create an answer. Enter the answer on the director PC to pair. Share pairing text privately. Both devices need a direct network path.</p><button data-action="offer">Create Director Offer</button><label>Received Pairing Text<textarea rows="2" data-input></textarea></label><button data-action="answer">Create Phone Answer</button><button data-action="finish">Complete Pairing On PC</button><label>Your Pairing Text<textarea readonly rows="2" data-output></textarea></label><p role="status"></p><div data-buttons></div><button data-action="close">Disconnect Remote</button>';
 const find=s=>panel.querySelector(s),message=s=>find('[role=status]').textContent=s;
 let peer=null,channel=null;
 function stop(){if(channel){channel.onclose=null;channel.close()}peer?.close();channel=null;peer=null;find('[data-buttons]').replaceChildren();find('[data-output]').value='';find('[data-input]').value='';message("Remote disconnected")}
 function attach(c,host){
 channel=c;c.onclose=()=>{find('[data-buttons]').replaceChildren();message("Remote disconnected")};
 c.onopen=()=>{message("Remote paired");if(!host)for(const [id,title] of Object.entries(actions)){const b=document.createElement("button");b.textContent=title;b.onclick=()=>{if(c.readyState==="open")c.send(id)};find('[data-buttons]').append(b)}};
 if(host)c.onmessage=ev=>{if(Object.hasOwn(actions,ev.data))onCommand(ev.data)};
 }
 async function local(p,desc){
 await p.setLocalDescription(desc);
 if(p.iceGatheringState!=="complete")await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>{p.removeEventListener("icegatheringstatechange",change);reject(Error("Network pairing timed out"))},10000);function change(){if(p.iceGatheringState==="complete"){clearTimeout(timeout);p.removeEventListener("icegatheringstatechange",change);resolve()}}p.addEventListener("icegatheringstatechange",change);change()});
 if(!p.localDescription.sdp.includes("a=candidate:"))throw Error("This browser provided no network address for pairing. Use a browser with local network access on the same Wi-Fi.");
 if(peer===p)find('[data-output]').value=JSON.stringify(p.localDescription);
 }
 panel.onclick=async ev=>{const action=ev.target.dataset.action;if(!action)return;try{
 if(action==="close"){stop();return}
 if(action==="finish"){const answer=JSON.parse(find('[data-input]').value);if(answer.type!=="answer"||!peer)throw Error("Enter the phone answer after creating an offer");await peer.setRemoteDescription(answer);return}
 const offer=action==="answer"?JSON.parse(find('[data-input]').value):null;if(offer&&offer.type!=="offer")throw Error("Enter the director offer");
 stop();const p=new RTCPeerConnection({iceServers:[]});peer=p;message("Preparing pairing text…");
 if(offer){p.ondatachannel=ev=>attach(ev.channel,false);await p.setRemoteDescription(offer);await local(p,await p.createAnswer())}
 else{attach(p.createDataChannel("ringside-remote"),true);await local(p,await p.createOffer())}
 message("Pairing text ready");
 }catch(err){message(err.message)}};
 addEventListener("pagehide",stop,{once:true});
}
