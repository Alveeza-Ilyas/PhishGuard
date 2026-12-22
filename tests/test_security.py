import os; os.environ.setdefault("SECRET_KEY", "x")
from backend.app import security as s
def test_hash_roundtrip():
    h = s.hash_password("Passw0rdX"); assert h != "Passw0rdX" and s.verify_password("Passw0rdX", h) and not s.verify_password("nope", h)
def test_unique_salts(): assert s.hash_password("a1b2c3d4") != s.hash_password("a1b2c3d4")
def test_token_and_revoke():
    t = s.make_token(1, "user"); p = s.decode_token(t); assert p["sub"] == "1"
    s.REVOKED.add(p["jti"]); assert s.decode_token(t) is None
    assert s.decode_token("garbage") is None
def test_password_policy(): assert s.password_problem("short1") and s.password_problem("onlyletters") and not s.password_problem("goodpass1")
def test_rate_limiter():
    r = s.RateLimiter(); assert all(r.allow("k", 3) for _ in range(3)) and not r.allow("k", 3)
