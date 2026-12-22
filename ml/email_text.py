import re
def clean(subject: str, body: str) -> str:
    t = f"{subject} {body}".lower()
    t = re.sub(r"https?://\S+", " urltoken ", t); t = re.sub(r"\S+@\S+", " emailtoken ", t)
    t = re.sub(r"\d+", " 0 ", t); t = re.sub(r"[^a-z0 ]", " ", t)
    return re.sub(r"\s+", " ", t).strip()
SIGNALS = {
 "Urgent language": ["urgent","immediately","immediate action","act now","within 24 hours","expires today","final notice","suspended"],
 "Credential request": ["password","login credentials","pin","otp","card number","payment details","verify your","confirm your"],
 "Impersonation indicator": ["security team","support team","dear customer","apple id","paypal","microsoft","your bank","hr department"],
 "Threatening message": ["account closure","legal action","freeze","report this","will be closed","penalty"],
}
def signals(subject, body):
    t = f"{subject} {body}".lower(); out = []
    for name, ws in SIGNALS.items():
        hit = [w for w in ws if re.search(r"(?<![a-z])" + re.escape(w) + r"(?![a-z])", t)]  # whole-word match
        if hit: out.append({"signal": name, "matches": hit[:4]})
    return out
def urls_in(text): return re.findall(r"https?://[^\s)>\]]+", text)
