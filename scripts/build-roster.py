"""Build a verified, multi-source WWE 2K26 portrait fallback index."""
from html.parser import HTMLParser
from urllib.request import Request, urlopen
from urllib.parse import urljoin, urlparse
import re, json, datetime
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

BASE = "https://www.thesmackdownhotel.com"
WWE = "https://www.wwe.com"
ROSTER = BASE + "/wwe2k26/roster/"
OFFICIAL = WWE + "/superstars"

def textname(s):
    s = re.sub(r"^\s*\d{2,3}\s+", "", s or "")
    s = re.sub(r"\s+NEW$", "", s, flags=re.I)
    return " ".join(s.split())

def fetch(url):
    req = Request(url, headers={
        "User-Agent": "Mozilla/5.0 (compatible; FOGGYStreams roster link index; contact via project repository)",
        "Accept": "text/html"
    })
    with urlopen(req, timeout=20) as res:
        return res.read(12000000).decode("utf-8", "replace")

def images(attrs, base):
    candidates = []
    for key in ("data-src", "data-lazy-src", "data-original", "src", "data-srcset", "srcset"):
        raw = attrs.get(key) or ""
        for part in raw.split(","):
            value = part.strip().split(" ")[0]
            if not value or value.startswith("data:"):
                continue
            url = urljoin(base, value)
            parsed = urlparse(url)
            if parsed.scheme != "https":
                continue
            if parsed.hostname not in (
                "www.thesmackdownhotel.com", "thesmackdownhotel.com",
                "www.wwe.com", "wwe.com"
            ):
                continue
            path = parsed.path.lower()
            if not re.search(r"\.(png|webp|avif|jpe?g)$", path):
                continue
            if "placeholder" in path or "default" in path:
                continue
            if base == BASE and not any(x in path for x in ("roster", "wrestlers", "wwe2k")):
                continue
            if base == WWE and not any(x in path for x in ("profile", "talent", "superstar")):
                continue
            candidates.append(url)

    def rank(url):
        path = urlparse(url).path.lower()
        if path.endswith((".png", ".jpg", ".jpeg")):
            return 0
        if path.endswith(".webp"):
            return 1
        return 2
    return sorted(set(candidates), key=rank)

class Cards(HTMLParser):
    def __init__(self, base):
        super().__init__(convert_charrefs=True)
        self.base = base
        self.card = None
        self.results = {}

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "a":
            path = urlparse(urljoin(self.base, attributes.get("href", ""))).path
            pattern = r"^/roster/wwe2k26/[^/]+/?$" if self.base == BASE else r"^/superstars/[^/]+/?$"
            self.card = {"name": attributes.get("title", ""), "images": [], "text": []} if re.match(pattern, path) else None
        elif tag == "img" and self.card is not None:
            self.card["images"].extend(images(attributes, self.base))
            if attributes.get("alt"):
                self.card["name"] = attributes["alt"]

    def handle_data(self, data):
        if self.card is not None:
            self.card["text"].append(data)

    def handle_endtag(self, tag):
        if tag == "a" and self.card is not None:
            card = self.card
            name = textname(card["name"] or " ".join(card["text"]))
            candidates = list(dict.fromkeys(card["images"]))
            if candidates and 1 < len(name) <= 80 and name.lower() not in ("image", "superstar", "view all"):
                self.results[name] = candidates
            self.card = None

def parse(html, base):
    parser = Cards(base)
    parser.feed(html)
    return parser.results

class SuperstarLinks(HTMLParser):
    def __init__(self, base):
        super().__init__(convert_charrefs=True)
        self.base = base
        self.current = None
        self.links = {}

    def handle_starttag(self, tag, attrs):
        if tag != "a":
            return
        attributes = dict(attrs)
        url = urljoin(self.base, attributes.get("href", ""))
        path = urlparse(url).path
        if re.match(r"^/superstars/[^/]+/?$", path):
            self.current = {"url": url, "name": attributes.get("title", ""), "text": []}

    def handle_data(self, data):
        if self.current is not None:
            self.current["text"].append(data)

    def handle_endtag(self, tag):
        if tag == "a" and self.current is not None:
            item = self.current
            name = textname(item["name"] or " ".join(item["text"]))
            if 1 < len(name) <= 80:
                self.links[name] = item["url"]
            self.current = None

class ProfileAssets(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.urls = []

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag in ("img", "source"):
            self.urls.extend(images(attributes, WWE))
        elif tag == "meta" and attributes.get("property", "").lower() in ("og:image", "twitter:image"):
            self.urls.extend(images({"src": attributes.get("content", "")}, WWE))

def official_portraits(roster_names):
    html = fetch(OFFICIAL)
    index = SuperstarLinks(WWE)
    index.feed(html)
    roster_by_key = {}
    for name in roster_names:
        roster_by_key.setdefault(roster_key(name), name)
    targets = [
        (roster_by_key[roster_key(name)], url)
        for name, url in index.links.items()
        if roster_key(name) in roster_by_key
    ]

    def fetch_profile(item):
        roster_name, url = item
        try:
            page = fetch(url)
            parser = ProfileAssets()
            parser.feed(page)
            return roster_name, list(dict.fromkeys(parser.urls))
        except Exception:
            return roster_name, []

    with ThreadPoolExecutor(max_workers=10) as pool:
        profiles = list(pool.map(fetch_profile, targets))
    return {name: urls for name, urls in profiles if urls}

def valid_image(url):
    try:
        req = Request(url, headers={
            "User-Agent": "Mozilla/5.0 (compatible; FOGGYStreams roster verification)",
            "Accept": "image/*",
            "Range": "bytes=0-4095"
        })
        with urlopen(req, timeout=8) as response:
            content_type = response.headers.get("Content-Type", "").lower()
            head = response.read(4096)
            return content_type.startswith("image/") and (
                head.startswith((b"\x89PNG", b"\xff\xd8\xff", b"RIFF", b"GIF8"))
                or b"ftypavif" in head[:32] or b"ftypavis" in head[:32]
            )
    except Exception:
        return False

def roster_key(value):
    import unicodedata
    return re.sub(
        r"[^a-z0-9]+", " ",
        unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode().lower()
    ).strip()

def as_urls(value):
    if isinstance(value, str):
        return [value] if value else []
    if isinstance(value, list):
        return [url for url in value if isinstance(url, str) and url.startswith("https://")]
    return []

def main():
    seed = json.loads(Path("wwe-2k26/roster-seed.json").read_text(encoding="utf-8"))
    cache = Path(".roster-cache/index.json")
    try:
        prior = json.loads(cache.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        prior = {}

    result = {}
    expected = prior.get("expected", 512)
    source_error = ""
    try:
        html = fetch(ROSTER)
        plain = re.sub(r"<[^>]*>", " ", html)
        match = re.search(r"\bALL\s*\(\s*(\d+)\s*\)", plain, re.I)
        expected = int(match[1]) if match else 512
        result = parse(html, BASE)
        print(f"Game roster source: {len(result)}/{expected} portrait entries")
        if len(result) < expected:
            source_error = "Source returned a partial roster; cached links were merged"
            for name, urls in prior.get("links", {}).items():
                result.setdefault(name, as_urls(urls))
    except Exception as exc:
        source_error = str(exc)
        result = {name: as_urls(urls) for name, urls in prior.get("links", {}).items()}
        expected = prior.get("expected", 512)

    official = {}
    official_error = ""
    try:
        official = official_portraits(result.keys())
        print(f"Official WWE portrait fallback: {len(official)} matching profiles")
    except Exception as exc:
        official_error = str(exc)
        print(f"Official WWE fallback unavailable: {official_error}")

    official_by_key = {roster_key(name): name for name in official}
    seed_by_key = {roster_key(name): name for name in seed}

    def check(item):
        name, source_urls = item
        candidates = list(as_urls(source_urls))
        official_name = official_by_key.get(roster_key(name))
        if official_name:
            candidates.extend(as_urls(official[official_name]))
        seed_name = seed_by_key.get(roster_key(name))
        if seed_name:
            candidates.append(seed[seed_name])
        candidates = list(dict.fromkeys(candidates))
        verified_urls = [url for url in candidates if valid_image(url)]
        return name, verified_urls or candidates, bool(verified_urls)

    with ThreadPoolExecutor(max_workers=10) as pool:
        checked = list(pool.map(check, result.items()))

    verified = sum(ok for name, urls, ok in checked)
    manifest = {name: urls for name, urls, ok in checked if urls}
    missing = [name for name, urls, ok in checked if not ok]

    required = ["The Miz", "Jeff Hardy", "Chad Gable", "Rey Fenix", "Penta", "Drew McIntyre"]
    def required_status(name):
        candidates = []
        official_name = official_by_key.get(roster_key(name))
        if official_name:
            candidates.extend(as_urls(official[official_name]))
        if name in seed:
            candidates.append(seed[name])
        return any(valid_image(url) for url in dict.fromkeys(candidates))
    with ThreadPoolExecutor(max_workers=6) as pool:
        required_results = list(pool.map(required_status, required))
    required_status_map = dict(zip(required, required_results))

    report = {
        "source": ROSTER,
        "fallback_source": OFFICIAL,
        "checked_utc": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "status": "complete" if len(result) >= expected and verified >= expected and all(required_status_map.values()) else "incomplete",
        "expected": expected,
        "indexed": len(result),
        "verified": verified,
        "missing": missing,
        "official_fallback_indexed": len(official),
        "required_portraits": required_status_map,
        "source_error": source_error,
        "official_fallback_error": official_error,
        "note": "Each Superstar has an ordered list of verified portrait URLs. The browser tries the next source automatically if an image fails. WWE.com profile images are a fallback and may not match the exact in-game attire."
    }

    target = Path("dist/wwe-2k26")
    target.mkdir(parents=True, exist_ok=True)
    (target / "roster-generated.js").write_text(
        "const GENERATED_ROSTER = " + json.dumps(manifest, ensure_ascii=False) + ";\n"
        "const GENERATED_COVERAGE = " + json.dumps(report, ensure_ascii=False) + ";\n",
        encoding="utf-8"
    )
    (target / "roster-coverage.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    cache.parent.mkdir(parents=True, exist_ok=True)
    cache.write_text(
        json.dumps({"expected": expected, "links": result}, ensure_ascii=False),
        encoding="utf-8"
    )

    print(
        f"ROSTER COVERAGE: {verified}/{expected} verified, {len(result)} indexed, "
        f"{len(missing)} unverified, {len(official)} official fallback portraits."
    )
    if report["status"] != "complete":
        print("::warning::Full artwork coverage is not verified; see roster-coverage.json")

    import os
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as out:
            out.write(
                "## WWE 2K26 Artwork Coverage\n\n"
                f"Status: **{report['status']}**\n\n"
                f"Verified {verified}/{expected}; indexed {len(result)}.\n\n"
                f"Official fallback profiles indexed: {len(official)}.\n\n"
                f"Requested portraits: {required_status_map}\n\n"
                f"Source error: {source_error or 'None'}\n"
                f"Official fallback error: {official_error or 'None'}\n"
            )

if __name__ == "__main__":
    main()
