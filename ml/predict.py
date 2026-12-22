"""Prediction pipeline + documented risk policy.
URL risk score  = round(100 * (0.7 * model_probability + 0.3 * heuristic)), heuristic = min(1, sum(rule weights)/60)
Email risk score = round(100 * (0.8 * model_probability + 0.2 * heuristic)), heuristic = min(1, signal_categories/3)
Categories: 0-34 Safe/Low, 35-69 Suspicious/Medium, 70-100 Phishing/High.
A prediction is an automated estimate, never a guarantee."""
import json, joblib, re
from urllib.parse import urlparse, urlunparse, parse_qsl
from functools import lru_cache
from ml import url_features as uf, email_text as et
from ml.common import MODELS
def category(score): return ("Safe / Low Risk" if score < 35 else "Suspicious / Medium Risk" if score < 70 else "Phishing / High Risk")
@lru_cache(maxsize=1)
def _url(): return joblib.load(MODELS/"url_model.joblib"), json.loads((MODELS/"url_meta.json").read_text())["version"]
@lru_cache(maxsize=1)
def _email(): return (joblib.load(MODELS/"email_vectorizer.joblib"), joblib.load(MODELS/"email_model.joblib"), json.loads((MODELS/"email_meta.json").read_text())["version"])
def mask_url(url: str) -> str:
    """Redact query values and credentials so sensitive tokens are never stored/displayed."""
    p = urlparse(uf.normalize(url)); host = p.hostname or ""
    q = "&".join(f"{k}=[redacted]" for k,_ in parse_qsl(p.query, keep_blank_values=True))
    return urlunparse((p.scheme, host + (f":{p.port}" if p.port else ""), p.path, "", q, ""))
def scan_url(url: str) -> dict:
    ok, msg = uf.validate_url(url)
    if not ok: raise ValueError(msg)
    model, ver = _url(); prob = float(model.predict_proba([uf.vector(url)])[0][1])
    reasons = uf.explain(url); h = min(1.0, sum(w for _,w in reasons if "HTTPS" not in _)/60)
    score = round(100*(0.7*prob + 0.3*h))
    return {"type":"url","masked_input":mask_url(url),"risk_score":score,"category":category(score),"model_probability":round(prob,4),
            "signals":[r for r,_ in reasons], "model_version":ver,
            "unavailable_metadata":["WHOIS/domain age","TLS certificate details","Live page content (URLs are never fetched)"],
            "disclaimer":"Automated prediction; not a 100% guarantee. HTTPS does not prove a site is legitimate."}
def scan_email(subject: str, body: str) -> dict:
    if not (body or "").strip(): raise ValueError("Email body is empty.")
    vec, clf, ver = _email(); prob = float(clf.predict_proba(vec.transform([et.clean(subject or "", body)]))[0][1])
    sigs = et.signals(subject or "", body); urls = et.urls_in(body)
    url_flags = []
    for u in urls[:5]:
        try:
            ok,_ = uf.validate_url(u)
            if ok: url_flags += [f"Link {mask_url(u)}: {r}" for r,_ in uf.explain(u) if "HTTPS" not in r][:2]
        except Exception: pass
    h = min(1.0, len(sigs)/3); score = round(100*(0.8*prob + 0.2*h))
    recs = ["Do not click links or open attachments.","Never share passwords, OTPs, PINs or card details by email.","Contact the organisation using an official website or phone number you already trust.","Report the message to your IT/security team or mail provider."] if score >= 35 else ["No strong phishing signals found, but stay cautious with unexpected requests."]
    return {"type":"email","risk_score":score,"category":category(score),"model_probability":round(prob,4),
            "signals":[f"{s['signal']}: {', '.join(s['matches'])}" for s in sigs]+url_flags,"recommendations":recs,"model_version":ver,
            "stored_preview":re.sub(r"https?://\S+","[link]",body)[:80]+"...","unavailable_metadata":["Sender/header authentication (SPF/DKIM/DMARC)","Attachments"],
            "disclaimer":"Automated prediction; not a 100% guarantee."}
