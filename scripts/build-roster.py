"""Build a verified, multi-source WWE 2K26 portrait fallback index."""
from html.parser import HTMLParser
from urllib.request import Request, urlopen
from urllib.parse import urljoin, urlparse
import re, json, datetime, hashlib, shutil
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

MAX_IMAGE_BYTES = 4 * 1024 * 1024

def image_extension(data):
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if data.startswith(b"\xff\xd8\xff"):
        return "jpg"
    if data.startswith((b"GIF87a", b"GIF89a")):
        return "gif"
    if len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "webp"
    if b"ftypavif" in data[:64] or b"ftypavis" in data[:64]:
        return "avif"
    return ""

def download_image(url):
    req = Request(url, headers={
        "User-Agent": "Mozilla/5.0 (compatible; FOGGYStreams local roster asset builder)",
        "Accept": "image/avif,image/webp,image/apng,image/*,*/*;q=0.8"
    })
    with urlopen(req, timeout=20) as response:
        data = response.read(MAX_IMAGE_BYTES + 1)
    if not data or len(data) > MAX_IMAGE_BYTES:
        raise ValueError("Image is empty or exceeds the 4 MB asset limit")
    ext = image_extension(data[:64])
    if not ext:
        raise ValueError("The response was not a supported image file")
    return ext, data

def local_filename(name, ext):
    slug = re.sub(r"[^a-z0-9]+", "-", roster_key(name)).strip("-")[:48] or "superstar"
    digest = hashlib.sha1(name.encode("utf-8")).hexdigest()[:8]
    return f"{slug}-{digest}.{ext}"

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
    image_cache_path = Path(".roster-cache/image-manifest.json")
    image_cache_dir = Path(".roster-cache/images")
    image_cache_dir.mkdir(parents=True, exist_ok=True)

    try:
        prior = json.loads(cache.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        prior = {}
    try:
        image_cache = json.loads(image_cache_path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        image_cache = {}
    if not isinstance(image_cache, dict):
        image_cache = {}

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

    # Seed links are build-time sources only; the published site receives local files.
    for name, url in seed.items():
        result.setdefault(name, as_urls(url))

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

    def localize(item):
        name, source_urls = item
        candidates = list(as_urls(source_urls))
        official_name = official_by_key.get(roster_key(name))
        if official_name:
            candidates.extend(as_urls(official[official_name]))
        seed_name = seed_by_key.get(roster_key(name))
        if seed_name:
            candidates.extend(as_urls(seed[seed_name]))
        candidates = list(dict.fromkeys(candidates))

        # Reuse previously downloaded artwork even when its source URL has changed.
        cached = image_cache.get(name, {})
        cached_file = cached.get("file") if isinstance(cached, dict) else None
        if isinstance(cached_file, str) and Path(cached_file).name == cached_file:
            path = image_cache_dir / cached_file
            try:
                header = path.read_bytes()[:64]
                if image_extension(header):
                    return name, cached.get("source", ""), cached_file, path.stat().st_size
            except OSError:
                pass

        for url in candidates:
            try:
                ext, data = download_image(url)
                filename = local_filename(name, ext)
                path = image_cache_dir / filename
                path.write_bytes(data)
                return name, url, filename, len(data)
            except Exception:
                continue
        return name, "", "", 0

    with ThreadPoolExecutor(max_workers=16) as pool:
        checked = list(pool.map(localize, result.items()))

    target = Path("dist/wwe-2k26")
    target.mkdir(parents=True, exist_ok=True)
    local_assets = target / "assets" / "roster"
    local_assets.mkdir(parents=True, exist_ok=True)

    manifest = {}
    next_cache = dict(image_cache)
    missing = []
    local_bytes = 0
    for name, source_url, filename, size in checked:
        if not filename:
            missing.append(name)
            continue
        source_path = image_cache_dir / filename
        if not source_path.is_file():
            missing.append(name)
            continue
        shutil.copy2(source_path, local_assets / filename)
        manifest[name] = "assets/roster/" + filename
        next_cache[name] = {"source": source_url, "file": filename}
        local_bytes += size

    required = [
        "Bron Breakker", "Randy Orton", "Oba Femi", "LA Knight",
        "Jacob Fatu", "Cody Rhodes", "Gunther", "Seth Rollins"
    ]
    required_status_map = {name: name in manifest for name in required}
    localized = len(manifest)

    report = {
        "source": ROSTER,
        "fallback_source": OFFICIAL,
        "checked_utc": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "status": "complete" if len(result) >= expected and localized >= expected and all(required_status_map.values()) else "incomplete",
        "hosting": "self-hosted",
        "expected": expected,
        "indexed": len(result),
        "verified": localized,
        "localized": localized,
        "asset_bytes": local_bytes,
        "asset_megabytes": round(local_bytes / (1024 * 1024), 2),
        "missing": missing,
        "official_fallback_indexed": len(official),
        "required_portraits": required_status_map,
        "source_error": source_error,
        "official_fallback_error": official_error,
        "note": "Built-in roster portraits are downloaded at deploy time and served from this site's own assets/roster folder. The control room does not request built-in portraits from external image servers. Source rights remain with their respective owners."
    }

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
    image_cache_path.write_text(
        json.dumps(next_cache, ensure_ascii=False), encoding="utf-8"
    )

    print(
        f"ROSTER COVERAGE: {localized}/{expected} locally hosted, "
        f"{len(missing)} missing, {local_bytes / (1024 * 1024):.2f} MB of local artwork."
    )
    if report["status"] != "complete":
        print("::warning::Local roster artwork is incomplete; see roster-coverage.json")
    if not all(required_status_map.values()):
        raise SystemExit("Required King of the Ring entrants are missing local portraits; deployment stopped.")

    import os
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as out:
            out.write(
                "## WWE 2K26 Local Artwork Coverage\n\n"
                f"Status: **{report['status']}**\n\n"
                f"Locally hosted: {localized}/{expected} portraits ({report['asset_megabytes']} MB).\n\n"
                f"Missing: {len(missing)}.\n\n"
                f"Required King of the Ring entrants: {required_status_map}\n\n"
                f"Official fallback profiles indexed: {len(official)}.\n\n"
                f"Source error: {source_error or 'None'}\n"
                f"Official fallback error: {official_error or 'None'}\n"
            )

if __name__ == "__main__":
    main()
