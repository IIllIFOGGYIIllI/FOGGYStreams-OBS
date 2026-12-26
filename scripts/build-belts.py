"""Cache verified WWE 2K26 championship renders. Failed downloads are non-fatal."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import Request, urlopen
import struct
BASE = "https://www.thesmackdownhotel.com/images/wrestling/titles/wwe2k23/"
FILES = ["undisputed-championship.png","world-heavyweight-championship_new.png","wwe-intercontinental-championship-2019.png","wwe-united-states-championship-2020.png","wwe-tag-team-championship-25.png","world-tag-team-championship-25.png","womens-undisputed-championship.png","womens-world-championship.png","women-s-intercontinental-championship.png","women-s-united-states-championship.png","wwe-womens-tag-team-championship.png"]
DEST = Path("dist/wwe-2k26/assets/belts")
DEST.mkdir(parents=True, exist_ok=True)
def download(name):
    try:
        req = Request(BASE + name, headers={"User-Agent": "Mozilla/5.0", "Referer": "https://www.thesmackdownhotel.com/"})
        with urlopen(req, timeout=12) as res:
            data = res.read(4 * 1024 * 1024 + 1)
        if len(data) > 4 * 1024 * 1024 or not data.startswith(b"\x89PNG\r\n\x1a\n") or len(data) < 1000:
            raise ValueError("Invalid PNG")
        w, h = struct.unpack(">II", data[16:24])
        if w < 200 or h < 80:
            raise ValueError("Unexpected image dimensions")
        (DEST / name).write_bytes(data)
        print(f"Belt cached: {name} ({w}x{h})")
        return True
    except Exception as exc:
        print(f"::warning::Belt unavailable {name}: {exc}")
        return False
with ThreadPoolExecutor(max_workers=6) as pool:
    results = list(pool.map(download, FILES))
print(f"Local belt artwork: {sum(results)}/{len(FILES)}")
