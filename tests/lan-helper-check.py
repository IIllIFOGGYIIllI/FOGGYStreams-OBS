import importlib.util
from pathlib import Path
p=Path(__file__).resolve().parents[1]/"wwe-2k26/remote/ringside-lan-helper.py"
spec=importlib.util.spec_from_file_location("lan",p);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
def fail(fn):
    try:fn()
    except ValueError:return
    raise AssertionError("Expected rejection")
h=m.dispatch("host-start",{},True,"192.168.1.10",100)
assert h["url"].startswith("http://192.168.1.10:8765/#")
invite=h["url"].split("#")[1];token=h["token"]
fail(lambda:m.dispatch("host-start",{},False,"192.168.1.10",101))
fail(lambda:m.dispatch("phone-join",{"invite":"bad"},False,"192.168.1.10",101))
phone=m.dispatch("phone-join",{"invite":invite},False,"192.168.1.10",101)
pt=phone["token"]
fail(lambda:m.dispatch("phone-join",{"invite":invite},False,"192.168.1.10",102))
assert m.dispatch("host-poll",{"token":token},True,"",102)["proof"]==phone["proof"]
assert not m.dispatch("phone-poll",{"token":pt},False,"",102)["approved"]
fail(lambda:m.dispatch("phone-command",{"token":pt,"command":{"type":"command"}},False,"",102))
m.dispatch("host-approve",{"token":token,"proof":phone["proof"]},True,"",103)
state={"type":"state","state":{"match":"Test"}}
m.dispatch("host-poll",{"token":token,"state":state},True,"",104)
assert m.dispatch("phone-poll",{"token":pt},False,"",104)["state"]==state
cmd={"v":1,"type":"command","id":"lan-1","action":"clear"}
m.dispatch("phone-command",{"token":pt,"command":cmd},False,"",105)
assert m.dispatch("host-poll",{"token":token},True,"",106)["commands"]==[cmd]
ack={"type":"ack","id":"lan-1","ok":True}
m.dispatch("host-poll",{"token":token,"packets":[ack]},True,"",107)
assert m.dispatch("phone-poll",{"token":pt},False,"",107)["packets"]==[ack]
fail(lambda:m.dispatch("phone-poll",{"token":pt},False,"",200))
m.dispatch("host-close",{"token":token},True,"",201)
fail(lambda:m.dispatch("phone-poll",{"token":pt},False,"",201))
print("LAN helper approval, one-time invitation, state, command, ack, expiry and disconnect passed.")
