"""URL feature extraction. Pure string analysis: URLs are NEVER fetched or opened."""
import math, re, ipaddress
from urllib.parse import urlparse, parse_qsl

KEYWORDS = ["login","signin","verify","secure","account","update","bank","confirm",
            "password","wallet","billing","support","suspend","unlock","invoice","payment"]
BRANDS = ["paypal","apple","microsoft","google","amazon","netflix","facebook","instagram","hbl","ubl","bank"]
SUSPICIOUS_TLDS = {"zip","top","xyz","click","work","support","gq","tk","ml","cf","icu","live","rest"}
SHORTENERS = {"bit.ly","tinyurl.com","t.co","goo.gl","is.gd","cutt.ly","ow.ly"}
FEATURE_NAMES = ["url_len","host_len","path_len","query_len","dots","subdomains","is_ip","has_at",
    "hyphens_host","digit_ratio","special_chars","https","keyword_hits","brand_in_subdomain",
    "suspicious_tld","punycode","entropy","nonstd_port","shortener","double_slash_path","path_depth"]

def normalize(url: str) -> str:
    url = url.strip()
    if not re.match(r"^[a-zA-Z][a-zA-Z0-9+.-]*://", url):
        url = "http://" + url   # assumed scheme only for parsing; https is not inferred
        return url
    return url

def validate_url(url: str):
    """Returns (ok, message). Only http/https allowed, bounded length, no whitespace."""
    if not url or len(url) > 2048: return False, "URL is empty or longer than 2048 characters."
    if re.search(r"\s", url.strip()): return False, "URL must not contain spaces."
    p = urlparse(normalize(url))
    if p.scheme not in ("http","https"): return False, "Only http and https URLs are supported."
    if not p.hostname or "." not in p.hostname and not _is_ip(p.hostname): return False, "URL has no valid hostname."
    return True, "ok"

def _is_ip(h):
    try: ipaddress.ip_address(h); return True
    except ValueError: return False

def _entropy(s):
    if not s: return 0.0
    return -sum((s.count(c)/len(s))*math.log2(s.count(c)/len(s)) for c in set(s))

def registered_domain(host: str) -> str:
    parts = host.split(".")
    return ".".join(parts[-2:]) if len(parts) >= 2 else host

def extract(url: str) -> dict:
    raw = url.strip(); had_scheme = "://" in raw
    p = urlparse(normalize(raw)); host = (p.hostname or "").lower()
    is_ip = _is_ip(host); parts = host.split(".")
    subs = parts[:-2] if not is_ip and len(parts) > 2 else []
    low = raw.lower(); rd = registered_domain(host)
    sub_text = ".".join(subs)
    brand_sub = int(any(b in sub_text or (b in host and b not in rd.split(".")[0]) for b in BRANDS))
    return {
        "url_len": len(raw), "host_len": len(host), "path_len": len(p.path), "query_len": len(p.query),
        "dots": host.count("."), "subdomains": len(subs), "is_ip": int(is_ip), "has_at": int("@" in raw),
        "hyphens_host": host.count("-"), "digit_ratio": sum(c.isdigit() for c in host)/max(1,len(host)),
        "special_chars": sum(raw.count(c) for c in "@?&=%_~#$!*"),
        "https": int(p.scheme == "https" and (had_scheme or raw.lower().startswith("https"))),
        "keyword_hits": sum(k in low for k in KEYWORDS), "brand_in_subdomain": brand_sub,
        "suspicious_tld": int(parts[-1] in SUSPICIOUS_TLDS), "punycode": int("xn--" in host),
        "entropy": _entropy(host), "nonstd_port": int(p.port not in (None,80,443)),
        "shortener": int(host in SHORTENERS), "double_slash_path": int("//" in p.path),
        "path_depth": len([x for x in p.path.split("/") if x]),
    }

def vector(url): f = extract(url); return [f[n] for n in FEATURE_NAMES]

def explain(url: str) -> list:
    """Human-readable reasons derived from features (also used by the heuristic score)."""
    f = extract(url); r = []
    if f["is_ip"]: r.append(("IP address used as hostname", 25))
    if f["has_at"]: r.append(("Contains '@' which can hide the real destination", 20))
    if f["brand_in_subdomain"]: r.append(("Brand name appears in a subdomain or look-alike host", 25))
    if f["suspicious_tld"]: r.append(("Uses a top-level domain often abused in phishing", 12))
    if f["punycode"]: r.append(("Punycode (xn--) host may be a look-alike character domain", 20))
    if f["shortener"]: r.append(("Link shortener hides the final destination", 15))
    if f["subdomains"] >= 3: r.append((f"Many subdomains ({f['subdomains']})", 12))
    if f["hyphens_host"] >= 2: r.append(("Several hyphens in hostname", 10))
    if f["keyword_hits"] >= 2: r.append((f"Sensitive keywords in URL ({f['keyword_hits']})", 12))
    if f["url_len"] > 90: r.append(("Unusually long URL", 8))
    if f["nonstd_port"]: r.append(("Non-standard port", 10))
    if f["digit_ratio"] > 0.3: r.append(("Hostname contains many digits", 8))
    if not f["https"]: r.append(("Not using HTTPS (note: HTTPS alone never proves a site is safe)", 6))
    return r
