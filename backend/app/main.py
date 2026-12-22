import json, logging, os, pathlib
from datetime import timedelta
from typing import Optional
from fastapi import FastAPI, Depends, HTTPException, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.orm import Session
from backend.app.database import Base, engine, SessionLocal, get_db, ROOT
from backend.app import models as m, security as sec
from ml import predict

log = logging.getLogger("phishguard")
DISCLAIMER = "Automated prediction. It is not a 100% guarantee; always verify through official channels."
MODELS_DIR = ROOT / "models"

# ---------- schemas ----------
class SignupIn(BaseModel):
    email: str = Field(pattern=r"^[^@\s]{1,64}@[^@\s]+\.[^@\s]{2,}$", max_length=254)
    name: str = Field(min_length=1, max_length=80)
    password: str = Field(min_length=8, max_length=128)
class LoginIn(BaseModel):
    email: str = Field(max_length=254); password: str = Field(max_length=128)
class ProfileIn(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=80)
    current_password: Optional[str] = Field(default=None, max_length=128)
    new_password: Optional[str] = Field(default=None, min_length=8, max_length=128)
class UrlIn(BaseModel): url: str = Field(min_length=1, max_length=2048)
class EmailIn(BaseModel):
    subject: str = Field(default="", max_length=300); body: str = Field(min_length=1, max_length=20000)
class FeedbackIn(BaseModel):
    rating: int = Field(ge=1, le=5); comment: str = Field(default="", max_length=1000)
    scan_id: Optional[int] = None; correct: Optional[bool] = None

# ---------- app ----------
app = FastAPI(title="PhishGuard API", version="1.0.0", description="AI-based phishing URL & email detection. Docs: /docs")
app.add_middleware(CORSMiddleware, allow_origins=os.environ.get("CORS_ORIGINS", "http://localhost:5173").split(","),
                   allow_methods=["*"], allow_headers=["*"])
bearer = HTTPBearer(auto_error=False)

@app.exception_handler(Exception)
async def unhandled(request: Request, exc: Exception):
    log.exception("Unhandled error")           # details go to the server log only
    return JSONResponse({"detail": "Internal server error"}, status_code=500)

@app.middleware("http")
async def security_headers(request: Request, call_next):
    resp = await call_next(request)
    resp.headers["X-Content-Type-Options"] = "nosniff"; resp.headers["X-Frame-Options"] = "DENY"
    resp.headers["Cache-Control"] = "no-store"
    return resp

def limit(name: str, env: str, default: int):
    def dep(request: Request):
        ip = request.client.host if request.client else "unknown"
        if not sec.limiter.allow(f"{name}:{ip}", int(os.environ.get(env, default))):
            raise HTTPException(429, "Too many requests. Please slow down and try again shortly.")
    return dep
auth_limit = limit("auth", "RATE_AUTH_PER_MIN", 10)
scan_limit = limit("scan", "RATE_SCAN_PER_MIN", 30)

def current_user(creds: HTTPAuthorizationCredentials = Depends(bearer), db: Session = Depends(get_db)) -> m.User:
    p = sec.decode_token(creds.credentials) if creds else None
    user = db.get(m.User, int(p["sub"])) if p else None
    if not user: raise HTTPException(401, "Not authenticated")
    return user
def admin_user(user: m.User = Depends(current_user)) -> m.User:
    if user.role != "admin": raise HTTPException(403, "Administrator access required")
    return user

def init_db():
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        ae, ap = os.environ.get("ADMIN_EMAIL"), os.environ.get("ADMIN_PASSWORD")
        if ae and ap and not db.scalar(select(m.User).where(m.User.email == ae.lower())):
            db.add(m.User(email=ae.lower(), name="Administrator", password_hash=sec.hash_password(ap), role="admin"))
        for name in ("url", "email"):
            f = MODELS_DIR / f"{name}_meta.json"
            if f.exists():
                meta = json.loads(f.read_text())
                if not db.scalar(select(m.ModelVersion).where(m.ModelVersion.version == meta["version"])):
                    db.add(m.ModelVersion(name=name, version=meta["version"], synthetic=meta["synthetic_data"],
                                          metrics_json=json.dumps({**meta["metrics"], "warning": meta.get("warning", "")})))
        db.commit()
init_db()

def user_out(u): return {"id": u.id, "email": u.email, "name": u.name, "role": u.role, "created_at": u.created_at}
def token_response(u): return {"token": sec.make_token(u.id, u.role), "user": user_out(u)}

# ---------- auth ----------
@app.post("/api/auth/signup", status_code=201, dependencies=[Depends(auth_limit)])
def signup(b: SignupIn, db: Session = Depends(get_db)):
    if (pw := sec.password_problem(b.password)): raise HTTPException(422, pw)
    email = b.email.lower()
    if db.scalar(select(m.User).where(m.User.email == email)): raise HTTPException(409, "An account with this email already exists.")
    u = m.User(email=email, name=b.name.strip(), password_hash=sec.hash_password(b.password), role="user")  # role is never client-controlled
    db.add(u); db.commit(); db.refresh(u)
    return token_response(u)

@app.post("/api/auth/login", dependencies=[Depends(auth_limit)])
def login(b: LoginIn, db: Session = Depends(get_db)):
    u = db.scalar(select(m.User).where(m.User.email == b.email.lower()))
    if not u or not sec.verify_password(b.password, u.password_hash): raise HTTPException(401, "Invalid email or password.")
    return token_response(u)

@app.post("/api/auth/logout")
def logout(creds: HTTPAuthorizationCredentials = Depends(bearer)):
    p = sec.decode_token(creds.credentials) if creds else None
    if p: sec.REVOKED.add(p["jti"])
    return {"ok": True}

@app.get("/api/auth/me")
def me(u: m.User = Depends(current_user)): return user_out(u)

@app.patch("/api/auth/me")
def update_me(b: ProfileIn, u: m.User = Depends(current_user), db: Session = Depends(get_db)):
    if b.name: u.name = b.name.strip()
    if b.new_password:
        if not b.current_password or not sec.verify_password(b.current_password, u.password_hash): raise HTTPException(400, "Current password is incorrect.")
        if (pw := sec.password_problem(b.new_password)): raise HTTPException(422, pw)
        u.password_hash = sec.hash_password(b.new_password)
    db.commit(); return user_out(u)

@app.delete("/api/auth/me")
def delete_me(u: m.User = Depends(current_user), db: Session = Depends(get_db)):
    db.query(m.Feedback).filter(m.Feedback.user_id == u.id).delete()
    db.delete(u); db.commit(); return {"ok": True}

# ---------- scanning ----------
def url_recs(score):
    if score < 35: return ["No strong phishing signals found, but only enter credentials on sites you reached via a trusted bookmark or official app."]
    return ["Do not open the link or enter any credentials, OTPs or payment details.", "Go to the organisation's site by typing its known address yourself.",
            "Report the link to your IT/security team or the impersonated organisation."]

def save_scan(db, user, r):
    s = m.Scan(user_id=user.id, type=r["type"], masked_input=r.get("masked_input") or r["stored_preview"], risk_score=r["risk_score"],
               category=r["category"], probability=r["model_probability"], model_version=r["model_version"])
    db.add(s); db.flush()
    recs = r.get("recommendations") or url_recs(r["risk_score"])
    for kind, items in (("signal", r["signals"]), ("recommendation", recs), ("metadata", r["unavailable_metadata"])):
        db.add_all(m.ScanSignal(scan_id=s.id, kind=kind, text=t) for t in items)
    db.commit(); db.refresh(s); return s

def scan_out(s: m.Scan):
    g = lambda k: [x.text for x in s.signals if x.kind == k]
    return {"id": s.id, "type": s.type, "masked_input": s.masked_input, "risk_score": s.risk_score, "category": s.category,
            "probability": s.probability, "model_version": s.model_version, "created_at": s.created_at,
            "signals": g("signal"), "recommendations": g("recommendation"), "unavailable_metadata": g("metadata"),
            "explanation": f"The trained model estimated a {s.probability:.0%} likelihood of phishing. Combined with rule-based warning signals, this gives a risk score of {s.risk_score}/100.",
            "disclaimer": DISCLAIMER}
def summary(s): return {k: getattr(s, k) for k in ("id", "type", "masked_input", "risk_score", "category", "created_at")}

@app.post("/api/scan/url", dependencies=[Depends(scan_limit)])
def scan_url(b: UrlIn, u: m.User = Depends(current_user), db: Session = Depends(get_db)):
    try: r = predict.scan_url(b.url)         # string analysis only: the URL is never fetched (no SSRF surface)
    except ValueError as e: raise HTTPException(422, str(e))
    return scan_out(save_scan(db, u, r))

@app.post("/api/scan/email", dependencies=[Depends(scan_limit)])
def scan_email(b: EmailIn, u: m.User = Depends(current_user), db: Session = Depends(get_db)):
    try: r = predict.scan_email(b.subject, b.body)
    except ValueError as e: raise HTTPException(422, str(e))
    return scan_out(save_scan(db, u, r))

def own_scan(db, u, sid):
    s = db.get(m.Scan, sid)
    if not s or s.user_id != u.id: raise HTTPException(404, "Scan not found")   # 404 for others' scans: no existence leak
    return s

@app.get("/api/scan/{sid}")
def get_scan(sid: int, u: m.User = Depends(current_user), db: Session = Depends(get_db)): return scan_out(own_scan(db, u, sid))

@app.delete("/api/scan/{sid}")
def delete_scan(sid: int, u: m.User = Depends(current_user), db: Session = Depends(get_db)):
    s = own_scan(db, u, sid)
    db.query(m.Feedback).filter(m.Feedback.scan_id == sid).update({"scan_id": None})
    db.delete(s); db.commit(); return {"ok": True}

@app.get("/api/history")
def history(type: Optional[str] = None, category: Optional[str] = None, limit: int = 100, u: m.User = Depends(current_user), db: Session = Depends(get_db)):
    q = select(m.Scan).where(m.Scan.user_id == u.id).order_by(m.Scan.created_at.desc(), m.Scan.id.desc()).limit(min(max(limit, 1), 500))
    if type in ("url", "email"): q = q.where(m.Scan.type == type)
    if category: q = q.where(m.Scan.category.startswith(category))
    return [summary(s) for s in db.scalars(q)]

@app.delete("/api/history")
def clear_history(u: m.User = Depends(current_user), db: Session = Depends(get_db)):
    ids = [i for (i,) in db.execute(select(m.Scan.id).where(m.Scan.user_id == u.id))]
    if ids:
        db.query(m.Feedback).filter(m.Feedback.scan_id.in_(ids)).update({"scan_id": None})
        db.query(m.ScanSignal).filter(m.ScanSignal.scan_id.in_(ids)).delete(synchronize_session=False)
        db.query(m.Scan).filter(m.Scan.id.in_(ids)).delete(synchronize_session=False)
    db.commit(); return {"deleted": len(ids)}

@app.get("/api/stats")
def stats(u: m.User = Depends(current_user), db: Session = Depends(get_db)):
    scans = list(db.scalars(select(m.Scan).where(m.Scan.user_id == u.id).order_by(m.Scan.created_at.desc(), m.Scan.id.desc())))
    cnt = lambda p: sum(1 for s in scans if s.category.startswith(p))
    from datetime import datetime, timezone
    today = datetime.now(timezone.utc).date(); days = {(today - timedelta(days=i)).isoformat(): 0 for i in range(6, -1, -1)}
    for s in scans:
        d = s.created_at.date().isoformat()
        if d in days: days[d] += 1
    return {"total": len(scans), "safe": cnt("Safe"), "suspicious": cnt("Suspicious"), "phishing": cnt("Phishing"),
            "url_scans": sum(s.type == "url" for s in scans), "email_scans": sum(s.type == "email" for s in scans),
            "recent": [summary(s) for s in scans[:5]], "per_day": [{"date": d, "scans": n} for d, n in days.items()]}

@app.post("/api/feedback", status_code=201)
def feedback(b: FeedbackIn, u: m.User = Depends(current_user), db: Session = Depends(get_db)):
    if b.scan_id is not None: own_scan(db, u, b.scan_id)
    db.add(m.Feedback(user_id=u.id, scan_id=b.scan_id, rating=b.rating, comment=b.comment.strip(), correct=b.correct)); db.commit()
    return {"ok": True}

# ---------- admin ----------
@app.get("/api/admin/metrics")
def admin_metrics(a: m.User = Depends(admin_user), db: Session = Depends(get_db)):
    total = db.scalar(select(func.count(m.Scan.id))); cat = lambda p: db.scalar(select(func.count(m.Scan.id)).where(m.Scan.category.startswith(p)))
    recent = db.execute(select(m.Scan, m.User.email).join(m.User, m.User.id == m.Scan.user_id).order_by(m.Scan.created_at.desc(), m.Scan.id.desc()).limit(10)).all()
    fb = list(db.scalars(select(m.Feedback)))
    return {"total_users": db.scalar(select(func.count(m.User.id))), "total_scans": total,
            "distribution": {"safe": cat("Safe"), "suspicious": cat("Suspicious"), "phishing": cat("Phishing")},
            "recent_activity": [{**summary(s), "user": email, "masked_input": s.masked_input[:60]} for s, email in recent],
            "models": [{"name": v.name, "version": v.version, "synthetic": v.synthetic, "metrics": json.loads(v.metrics_json)} for v in db.scalars(select(m.ModelVersion).order_by(m.ModelVersion.id))],
            "feedback": {"count": len(fb), "avg_rating": round(sum(f.rating for f in fb) / len(fb), 2) if fb else None,
                         "marked_correct": sum(f.correct is True for f in fb), "marked_incorrect": sum(f.correct is False for f in fb),
                         "recent": [{"rating": f.rating, "comment": f.comment[:200], "created_at": f.created_at} for f in sorted(fb, key=lambda f: f.id, reverse=True)[:5]]}}

@app.get("/api/admin/users")
def admin_users(a: m.User = Depends(admin_user), db: Session = Depends(get_db)):
    return [{**user_out(u), "scans": len(u.scans)} for u in db.scalars(select(m.User).order_by(m.User.id))]

@app.delete("/api/admin/users/{uid}")
def admin_delete_user(uid: int, a: m.User = Depends(admin_user), db: Session = Depends(get_db)):
    if uid == a.id: raise HTTPException(400, "You cannot delete your own admin account here.")
    t = db.get(m.User, uid)
    if not t: raise HTTPException(404, "User not found")
    db.query(m.Feedback).filter(m.Feedback.user_id == uid).delete(); db.delete(t); db.commit(); return {"ok": True}
