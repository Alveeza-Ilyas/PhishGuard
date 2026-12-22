"""SYNTHETIC DEVELOPMENT DATA ONLY. Generated from templates; NOT real-world data.
Metrics computed on it must never be presented as real-world performance.
To use real data see ml/README_DATA.md."""
import random, pandas as pd
L_DOMAINS = ["shopmart.com","newsdaily.org","uni-portal.edu","cloudnotes.io","travelgo.com","techblog.net","bookhaven.com","fitlife.co","citybank.com","paypal.com","amazon.com","github.com","wikipedia.org","microsoft.com","google.com"]
L_PATHS = ["","/","/about","/products/item-%d","/blog/2024/post-%d","/help/faq","/search?q=shoes&page=%d","/docs/guide","/login","/account/settings"]
BRANDS = ["paypal","apple","microsoft","google","amazon","netflix","hbl","ubl","facebook"]
KW = ["login","verify","secure","update","account","confirm","billing","support","unlock"]
TLDS = ["xyz","top","click","work","tk","icu","com","net","info"]
def _legit(r):
    s = r.choice(["https://","https://","https://","http://"])
    sub = r.choice(["","www.","blog.","shop.","mail.","docs."])
    path = r.choice(L_PATHS)
    if "%d" in path: path = path % r.randint(1,999)
    return s + sub + r.choice(L_DOMAINS) + path
def _phish(r):
    b, k = r.choice(BRANDS), r.choice(KW); t = r.choice(TLDS); n = r.randint(1,9999)
    k2 = r.randint(0,9)
    forms = [
     f"http://{b}-{k}-{n}.{t}/{k}", f"https://{b}.{k}.{r.choice(['secure-id','verifyme','acct-help'])}.{t}/signin?id={n}",
     f"http://{r.randint(11,223)}.{r.randint(0,255)}.{r.randint(0,255)}.{r.randint(1,254)}/{b}/{k}.php",
     f"https://www.{b}.com@{r.choice(['evil-host','getlink'])}{n}.{t}/{k}", f"http://{b}{n}.{t}/{k}/account/update?session={n}",
     f"https://{k}-{b}.{t}/", f"http://bit.ly/{k}{n}", f"https://secure.{b}.{k}-center.{t}/confirm/{n}",
     f"https://{r.choice(['mail','portal','app'])}.{r.choice(L_DOMAINS)}-{k}.{t}/",  # near-legit look-alike
    ]
    return r.choice(forms[:6] if k2 < 7 else forms)
def make_urls(n=3000, seed=42):
    r = random.Random(seed); rows = []
    for _ in range(n//2): rows.append((_legit(r), 0))
    for _ in range(n//2): rows.append((_phish(r), 1))
    return pd.DataFrame(rows, columns=["url","label"])

URG = ["Your account will be suspended within 24 hours","Immediate action required","Final notice: act now","Your access expires today","Urgent: verify now"]
CRED = ["Please confirm your password","Verify your login credentials","Enter your PIN and OTP to continue","Update your payment details to avoid interruption","Provide your card number to restore access"]
IMP = ["Dear customer, this is the PayPal security team","Message from Microsoft support","Your bank has detected unusual activity","Apple ID security alert","HR department: payroll update"]
THR = ["Failure to respond will result in account closure","We will report this and freeze your funds","Legal action will be taken"]
LEG = ["Hi team, the meeting notes from Tuesday are attached","Your order has shipped and will arrive on Friday","Here is the agenda for next week's project review","Thanks for your payment, a receipt is attached","Reminder: lecture moved to room 12 tomorrow","Happy birthday! Lunch on us at noon","The monthly newsletter is ready to read","Please find the assignment brief and deadline below"]
CLOSE = ["Regards","Thanks","Best wishes","Kind regards","See you soon"]
def make_emails(n=1600, seed=7):
    r = random.Random(seed); rows = []
    for i in range(n//2):
        body = " ".join(r.sample(LEG, r.randint(2,3)) + ([r.choice(URG)] if r.random()<0.1 else []) + [r.choice(CLOSE)]) + f" ref {r.randint(1,99999)}"
        rows.append((r.choice(["Meeting notes","Order update","Weekly agenda","Receipt","Reminder","Hello"]), body, 0))
    for i in range(n//2):
        parts = [r.choice(IMP), r.choice(URG), r.choice(CRED)] + ([r.choice(THR)] if r.random()<0.6 else [])
        r.shuffle(parts); parts = [p for p in parts if r.random() > 0.15] or parts[:1]
        if r.random()<0.3: parts.append(r.choice(LEG))
        rows.append((r.choice(["Security alert","Action required","Account notice","Verify now","Payment problem"]), " ".join(parts)+f" ref {r.randint(1,99999)}", 1))
    return pd.DataFrame(rows, columns=["subject","body","label"])
