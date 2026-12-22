"""Password hashing, JWT tokens, rate limiting. No web-framework imports so it is unit-testable."""
import hashlib, hmac, os, secrets, time, uuid
from collections import defaultdict, deque
import jwt

SECRET = os.environ.get("SECRET_KEY") or secrets.token_urlsafe(48)  # random per-run if unset (tokens reset on restart)
ALGO, TOKEN_HOURS, ITER = "HS256", 8, 200_000
REVOKED: set = set()   # jti values of logged-out tokens (in-memory; cleared on restart)

def hash_password(pw: str) -> str:
    salt = secrets.token_hex(16)
    h = hashlib.pbkdf2_hmac("sha256", pw.encode(), bytes.fromhex(salt), ITER).hex()
    return f"pbkdf2_sha256${ITER}${salt}${h}"

def verify_password(pw: str, stored: str) -> bool:
    try:
        _, it, salt, h = stored.split("$")
        calc = hashlib.pbkdf2_hmac("sha256", pw.encode(), bytes.fromhex(salt), int(it)).hex()
        return hmac.compare_digest(calc, h)
    except Exception:
        return False

def password_problem(pw: str):
    if len(pw) < 8: return "Password must be at least 8 characters."
    if not any(c.isalpha() for c in pw) or not any(c.isdigit() for c in pw): return "Password must contain letters and numbers."
    return None

def make_token(user_id: int, role: str) -> str:
    now = int(time.time())
    return jwt.encode({"sub": str(user_id), "role": role, "jti": uuid.uuid4().hex, "iat": now, "exp": now + TOKEN_HOURS * 3600}, SECRET, algorithm=ALGO)

def decode_token(token: str):
    """Returns payload or None (invalid, expired or revoked)."""
    try:
        p = jwt.decode(token, SECRET, algorithms=[ALGO])
    except jwt.PyJWTError:
        return None
    return None if p.get("jti") in REVOKED else p

class RateLimiter:
    """Sliding-window limiter keyed by client id."""
    def __init__(self): self.hits = defaultdict(deque)
    def allow(self, key: str, limit: int, window: int = 60) -> bool:
        now = time.time(); q = self.hits[key]
        while q and q[0] < now - window: q.popleft()
        if len(q) >= limit: return False
        q.append(now); return True
limiter = RateLimiter()
