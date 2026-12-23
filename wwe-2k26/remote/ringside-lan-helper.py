#!/usr/bin/env python3
"""Ringside Live LAN helper. Python 3 standard library only. Keep this window open."""
import json, socket, threading, time, secrets, os, sys
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler

PORT = 8765
ORIGIN = "https://iillifoggyiilli.github.io"
PHONE_HTML = "<!doctype html><html lang=\"en-AU\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Ringside Live LAN Remote</title><style>\n*{box-sizing:border-box}body{margin:0;background:#0b0c10;color:#f3f4f7;font:16px system-ui,sans-serif}header{padding:18px;background:#161922;border-bottom:3px solid #d90b23}h1{margin:0;font-size:24px}small{color:#c5cad3}main{max-width:780px;margin:auto;padding:14px}section,article{background:#141720;border:1px solid #303541;border-radius:8px;padding:14px;margin:10px 0}h2{font-size:20px;margin:0 0 10px}h3{font-size:17px}button,select{font:inherit;color:#fff;background:#252a36;border:1px solid #505764;border-radius:6px;padding:12px;margin:4px 4px 4px 0}button.primary{background:#b9081c;border-color:#d90b23}button:disabled{opacity:.4}.stats{display:flex;gap:12px;flex-wrap:wrap}.stats b{font-size:24px;display:block}.stats div{flex:1;padding:8px;border-left:3px solid #d90b23}#status{color:#e8c5cb;overflow-wrap:anywhere}#live[hidden]{display:none}footer{font-size:12px;color:#c5cad3}.button-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.button-grid button{margin:0;min-height:50px}.queue-item{display:block;width:100%;text-align:left;margin:5px 0;padding:12px;line-height:1.35}.queue-item.selected{border-color:#d90b23;box-shadow:inset 4px 0 #d90b23}.queue-item small{display:block;margin-top:4px}.queue-item.done{opacity:.72}summary{padding:12px;font-weight:700;color:#e0e3ea}details{border:1px solid #303541;border-radius:8px;margin:12px 0;background:#141720}.person-row{border-top:1px solid #303541;padding:10px 0}.person-row b{display:block;margin-bottom:6px}#director-top{border-top:3px solid #d90b23}#status{position:sticky;top:0;z-index:3;background:#0b0c10;padding:10px 0;margin:0}</style><header><small>FOGGYSTREAMS</small><h1>Ringside Live Remote</h1><small>LAN • v1.4.0</small></header><main><p id=\"status\" role=\"status\">Connecting to PC…</p><div id=\"live\" hidden><section id=\"director-top\"><h2>Live Director</h2><p id=\"event\"></p><div id=\"quick-graphics\" class=\"button-grid\"></div></section><section id=\"match-queue\"><h2>Event Running Order</h2><p id=\"progress\"></p><div id=\"queue\"></div><div id=\"advance\"></div></section><section id=\"match-controls\"><h2>Match Producer</h2><div id=\"current-match\"></div><label>Victory Method <select id=\"victory-method\"><option>Pinfall</option><option>Submission</option><option>Elimination</option><option>Disqualification</option><option>Count Out</option><option>Knockout</option><option>Other</option></select></label><div id=\"match-actions\"></div></section><section id=\"title-controls\"><h2>Championships</h2><div id=\"titles\"></div></section><details id=\"rumble-panel\"><summary>Royal Rumble / Elimination Credits</summary><section><h2 id=\"match\"></h2><p id=\"obs\"></p><div class=\"stats\"><div><small>Entered</small><b id=\"entered\"></b></div><div><small>In Ring</small><b id=\"active\"></b></div><div><small>Out</small><b id=\"out\"></b></div></div></section><section><h2>Elimination Credits</h2><div id=\"credits\"></div></section></details><section><h2>Replay Director</h2><p id=\"replay\"></p><select id=\"clips\"></select><div id=\"replay-buttons\"></div></section><details id=\"rumble-active\"><summary>Active Rumble Superstars</summary><div id=\"wrestlers\"></div></details></div><footer>Private local connection. Keep the PC control room and Windows helper open.</footer></main><script>\n\"use strict\";const $=id=>document.getElementById(id),status=s=>$(\"status\").textContent=s;let invite=location.hash.slice(1),token=\"\",state=null,pending=null,signature=\"\",stopped=false,seq=0;history.replaceState(null,\"\",location.pathname);async function api(op,data){const c=new AbortController(),timeout=setTimeout(()=>c.abort(),4500);try{const r=await fetch(\"/api/\"+op,{method:\"POST\",headers:{\"Content-Type\":\"application/json\"},body:JSON.stringify(data),signal:c.signal,cache:\"no-store\"}),j=await r.json();if(!r.ok||j.error)throw Error(j.error||\"Request failed\");return j}finally{clearTimeout(timeout)}}function el(tag,text){const n=document.createElement(tag);n.textContent=text;return n}function btn(label,action,args={},primary=false,disabled=false){const b=el(\"button\",label);b.className=primary?\"primary\":\"\";b.disabled=disabled||!!pending;b.onclick=()=>send(action,args);return b}function renderDirector(s){const d=s.director;for(const id of [\"director-top\",\"match-queue\",\"match-controls\",\"title-controls\"])$(id).hidden=!d;if(!d)return;$(\"event\").textContent=d.event+\" • \"+(s.graphic===\"clear\"?\"Program Clear\":\"On Air: \"+s.graphic);const labels={\"intro\":\"Show Intro\",\"event-card\":\"Event Rundown\",\"match-card\":\"Match Card\",\"up-next\":\"Up Next\",\"tournament\":\"Tournament Bracket\",\"championship\":\"Championship Spotlight\",\"elimination\":\"Elimination Tracker\",\"match-result\":\"Recorded Result\",\"royal-rumble\":\"Rumble Tracker\"};$(\"quick-graphics\").replaceChildren(...Object.entries(labels).map(([g,label])=>btn(label,\"graphic\",{graphic:g},g===\"event-card\",!s.obs||!d.graphics.includes(g))),btn(\"Take PC Cue\",\"cue\",{},false,!s.obs),btn(\"Clear Graphic\",\"clear\",{},true,!s.obs));$(\"progress\").textContent=d.matches.filter(x=>x.winner).length+\" / \"+d.matches.length+\" completed\";$(\"queue\").replaceChildren(...d.matches.map(x=>{const b=btn((x.index+1)+\". \"+x.heading,\"select-match\",{index:x.index,key:x.key},false,false);b.className=\"queue-item\"+(x.index===d.active?\" selected\":\"\")+(x.winner?\" done\":\"\");b.append(el(\"small\",x.winner?\"Winner: \"+x.winner:x.pending?\"Awaiting qualifiers\":x.names.join(\" • \")));return b}));$(\"advance\").replaceChildren(btn(\"Next Unfinished Match\",\"next-match\",{},true,!d.matches.some(x=>x.index>d.active&&!x.winner)));const m=d.current,root=$(\"current-match\"),out=$(\"match-actions\");root.replaceChildren();out.replaceChildren();if(m){root.append(el(\"h3\",m.heading),el(\"p\",m.winner?\"Winner: \"+m.winner:m.title||\"Current match\"));const method=$(\"victory-method\");for(const x of m.people){const row=el(\"div\",\"\");row.className=\"person-row\";row.append(el(\"b\",x.name+(x.eliminated?\" — Eliminated\":\"\")));const args={key:m.key,index:x.index};if(x.hidden)row.append(btn(\"Reveal\",\"match-reveal\",args,true,!s.obs||!!m.winner));else{const win=btn(\"Record Winner\",\"match-result\",{...args,method:method.value},true,!s.obs||!m.canRecord||x.eliminated);win.onclick=()=>{if(confirm(\"Record \"+x.name+\" as winner?\"))send(\"match-result\",{...args,method:method.value})};row.append(win);if(m.people.length>2)row.append(btn(\"Eliminate\",\"match-eliminate\",args,false,!s.obs||x.eliminated||!!m.winner))}root.append(row)}out.append(btn(\"Undo Elimination\",\"match-undo\",{key:m.key},false,!s.obs||!m.canUndo||!!m.winner));if(m.canCrown){const crown=btn(\"Confirm Championship Winner\",\"crown\",{key:m.key},true,!s.obs);crown.onclick=()=>{if(confirm(\"Crown \"+m.winner+\" as \"+m.title+\" champion?\"))send(\"crown\",{key:m.key})};out.append(crown)}}$(\"titles\").replaceChildren(...d.titles.map(t=>{const row=el(\"div\",\"\");row.className=\"person-row\";row.append(el(\"b\",t.name),el(\"p\",t.holder),btn(\"Show Championship\",\"title-graphic\",{title:t.name},false,!s.obs));return row}));if(d.rumble)$(\"rumble-panel\").open=true}function render(){const sig=JSON.stringify([state,!!pending]);if(sig===signature)return;signature=sig;$(\"live\").hidden=!state;if(!state)return;const s=state;renderDirector(s);$(\"match\").textContent=s.match;$(\"obs\").textContent=(s.obs?\"OBS connected\":\"OBS offline\")+\" • \"+s.graphic;for(const k of [\"entered\",\"active\",\"out\"])$(k).textContent=s[k];const c=$(\"credits\");c.replaceChildren();for(const v of s.credits||[]){const a=el(\"article\",\"\");a.append(el(\"h3\",\"OUT — \"+v.name),el(\"p\",v.estimate?\"Estimated: \"+v.estimate:\"Choose the eliminator\"));for(const n of [...(v.choices||[]),...(v.other||[])])a.append(btn(n,\"credit\",{event:v.event,wrestler:n},n===v.estimate));c.append(a)}if(!c.children.length)c.append(el(\"p\",\"No pending credits.\"));const r=s.replay||{},select=$(\"clips\"),old=select.value;select.replaceChildren(new Option(\"Choose replay\",\"\"));for(const x of r.clips||[])select.add(new Option(x.label,x.id));if([...select.options].some(o=>o.value===old))select.value=old;else if(select.options.length>1)select.selectedIndex=1;$(\"replay\").textContent=r.playing?\"Replay on air\":r.busy?\"Replay busy\":r.configured?\"Ready\":\"Configure replay on PC\";$(\"replay-buttons\").replaceChildren(btn(\"Start Buffer\",\"replay-start\",{},false,!s.obs||r.busy),btn(\"Save Replay\",\"replay-save\",{},false,!s.obs||r.busy||r.playing),btn(\"Take Replay To Air\",\"replay-play\",{clip:select.value},true,!select.value||r.busy||r.playing),btn(\"Return To Live\",\"replay-return\",{},false,!r.playing));select.onchange=()=>{signature=\"\";render()};$(\"wrestlers\").replaceChildren(...(s.wrestlers||[]).map(x=>el(\"p\",(x.number?\"#\"+x.number+\" — \":\"\")+x.name+\" · \"+x.elims+\" eliminations\")))}\nasync function send(action,args){if(!state||pending)return;const id=\"lan-\"+Date.now()+\"-\"+(++seq);pending={id,at:Date.now()};render();try{await api(\"phone-command\",{token,command:{v:1,type:\"command\",id,action,args}});status(\"Sending to PC…\")}catch(e){pending=null;status(e.message);render()}}\nasync function poll(){if(stopped)return;try{const j=await api(\"phone-poll\",{token});if(!j.approved){status(\"Verification: \"+j.proof+\" — approve this code on your PC.\");state=null}else{state=j.state?.state||null;let ack=(j.packets||[]).find(x=>x.id===pending?.id);if(ack){pending=null;status((ack.ok?\"Applied: \":\"Not applied: \")+ack.message)}else if(pending&&Date.now()-pending.at>20000){pending=null;status(\"PC response timed out. Check state before retrying.\")}else if(!pending&&!state)status(\"Approved — waiting for PC state…\");else if(!pending&&state&&$(\"status\").textContent.startsWith(\"Verification\"))status(\"PC connected\");}render();setTimeout(poll,650)}catch(e){state=null;render();status(\"Disconnected: \"+e.message+\". Open a new pairing link from the PC.\");stopped=true}}\n(async()=>{if(!/^[a-f0-9]{32}$/.test(invite)){status(\"Open the fresh pairing link shown in your PC control room.\");return}try{const j=await api(\"phone-join\",{invite});invite=\"\";token=j.token;status(\"Verification: \"+j.proof+\" — approve this code on your PC.\");poll()}catch(e){status(e.message)}})();\n</script></html>"
def local_ip():
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("192.0.2.1", 9))
            return s.getsockname()[0]
    except OSError:
        return socket.gethostbyname(socket.gethostname())
def new_session():
    return dict(host="",invite="",phone="",proof="",approved=False,updated=0,created=0,commands=[],packets=[],state=None)
session = new_session()
lock = threading.Lock()
def require(condition,message):
    if not condition: raise ValueError(message)
def dispatch(op, data, host, ip, now=None):
    global session
    now = time.monotonic() if now is None else now
    with lock:
        if op == "host-start":
            require(host,"Host must be on this PC")
            session = new_session()
            session.update(host=secrets.token_hex(32),invite=secrets.token_hex(16),updated=now,created=now)
            return {"token":session["host"],"url":f"http://{ip}:{PORT}/#{session['invite']}"}
        if op.startswith("host-"):
            require(host and bool(session["host"]) and secrets.compare_digest(str(data.get("token","")),session["host"]),"Host session expired — reconnect helper")
            session["updated"]=now
            if op=="host-close": session=new_session();return {}
            if op=="host-approve":
                require(session["phone"] and data.get("proof")==session["proof"],"No matching phone verification")
                session["approved"]=True;return {}
            if op=="host-poll":
                if session["approved"]:
                    state=data.get("state")
                    if isinstance(state,dict) and state.get("type")=="state":session["state"]=state
                    packets=data.get("packets")
                    if isinstance(packets,list):
                        session["packets"]=(session["packets"]+[x for x in packets if isinstance(x,dict) and x.get("type")=="ack"]) [-100:]
                commands=session["commands"];session["commands"]=[]
                return dict(proof=session["proof"],approved=session["approved"],commands=commands if session["approved"] else [])
        require(not host,"Use the phone pairing link")
        require(session["host"] and now-session["updated"]<45,"PC is not connected to the helper")
        if op=="phone-join":
            require(now-session["created"]<180 and session["invite"] and secrets.compare_digest(str(data.get("invite","")),session["invite"]),"Pairing link expired — create a new link on PC")
            session["invite"]="";session["phone"]=secrets.token_hex(32);session["proof"]=secrets.token_hex(3).upper()
            return dict(token=session["phone"],proof=session["proof"])
        require(session["phone"] and secrets.compare_digest(str(data.get("token","")),session["phone"]),"Phone session expired")
        if op=="phone-poll":
            packets=session["packets"];session["packets"]=[]
            return dict(proof=session["proof"],approved=session["approved"],state=session["state"] if session["approved"] else None,packets=packets if session["approved"] else [])
        if op=="phone-command":
            require(session["approved"],"Approve phone on PC first")
            command=data.get("command")
            require(isinstance(command,dict) and command.get("type")=="command" and len(json.dumps(command))<=2000,"Invalid command")
            require(len(session["commands"])<20,"PC command queue full")
            session["commands"].append(command);return {}
        raise ValueError("Unknown action")

class Handler(BaseHTTPRequestHandler):
    server_version="RingsideLAN/1.4"
    def log_message(self,*args): pass
    def headers_for(self, code, kind, length=0, cors=False):
        self.send_response(code);self.send_header("Content-Type",kind);self.send_header("Content-Length",str(length));self.send_header("Cache-Control","no-store");self.send_header("X-Content-Type-Options","nosniff");self.send_header("Referrer-Policy","no-referrer")
        if cors:
            self.send_header("Access-Control-Allow-Origin",ORIGIN);self.send_header("Vary","Origin");self.send_header("Access-Control-Allow-Methods","POST, OPTIONS");self.send_header("Access-Control-Allow-Headers","Content-Type");self.send_header("Access-Control-Allow-Private-Network","true")
        self.end_headers()
    def send_json(self, code, obj, cors=False):
        payload=json.dumps(obj).encode();self.headers_for(code,"application/json",len(payload),cors);self.wfile.write(payload)
    def is_host(self):return self.client_address[0]=="127.0.0.1" and self.headers.get("Origin")==ORIGIN and self.headers.get("Host")==f"127.0.0.1:{PORT}"
    def do_OPTIONS(self):
        if not self.is_host():self.send_json(403,{"error":"Origin not allowed"});return
        self.headers_for(204,"text/plain",cors=True)
    def do_GET(self):
        if self.path.split("?")[0]!="/":self.send_json(404,{"error":"Not found"});return
        body=PHONE_HTML.encode();self.headers_for(200,"text/html; charset=utf-8",len(body));self.wfile.write(body)
    def do_POST(self):
        host=self.is_host()
        try:
            require(self.path.startswith("/api/"),"Unknown endpoint")
            require(host or self.headers.get("Origin")==f"http://{self.headers.get('Host','')}" and self.headers.get("Host","").endswith(f":{PORT}"),"Origin not allowed")
            require(self.headers.get("Content-Type","").split(";")[0]=="application/json","JSON required")
            n=int(self.headers.get("Content-Length","0"));require(0<n<=262144,"Invalid request size")
            data=json.loads(self.rfile.read(n));require(isinstance(data,dict),"Invalid JSON")
            result=dispatch(self.path[5:],data,host,self.server.lan_ip)
            self.send_json(200,result,host)
        except (ValueError,TypeError,KeyError) as exc:self.send_json(400,{"error":str(exc)},host)
def main():
    ip=local_ip()
    if ip.startswith("127.") or ip=="0.0.0.0":
        print("Could not identify a LAN address. Connect your PC to your router.");return
    server=ThreadingHTTPServer(("0.0.0.0",PORT),Handler);server.lan_ip=ip
    print("Ringside Live LAN helper v1.4.0")
    print(f"Local network: http://{ip}:{PORT}")
    print("Keep this window open. If Windows Firewall asks, allow PRIVATE networks only.")
    print("Open the Ringside Live control room and click Connect LAN Helper.")
    print("Do not port-forward this service. Ctrl+C stops the helper.")
    try:server.serve_forever()
    except KeyboardInterrupt:pass
    finally:server.server_close()
if __name__=="__main__":
    try:main()
    except OSError as e:
        print("Could not start helper:",e)
        if os.name=="nt":input("Press Enter to close...")
