import pytest
from fastapi.testclient import TestClient
from backend.app.main import app
c = TestClient(app)
def signup(email, pw="Passw0rdX"):
    r = c.post("/api/auth/signup", json={"email": email, "name": "T", "password": pw}); assert r.status_code == 201, r.text
    return {"Authorization": "Bearer " + r.json()["token"]}
def test_auth_flow():
    h = signup("a@test.com")
    assert c.get("/api/auth/me", headers=h).json()["role"] == "user"
    assert c.post("/api/auth/signup", json={"email": "a@test.com", "name": "T", "password": "Passw0rdX"}).status_code == 409
    assert c.post("/api/auth/login", json={"email": "a@test.com", "password": "wrong"}).status_code == 401
    assert c.post("/api/auth/login", json={"email": "a@test.com", "password": "Passw0rdX"}).status_code == 200
    c.post("/api/auth/logout", headers=h); assert c.get("/api/auth/me", headers=h).status_code == 401
def test_weak_password_and_role_injection():
    assert c.post("/api/auth/signup", json={"email": "w@test.com", "name": "T", "password": "password"}).status_code == 422
    r = c.post("/api/auth/signup", json={"email": "r@test.com", "name": "T", "password": "Passw0rdX", "role": "admin"})
    assert r.json()["user"]["role"] == "user"
def test_scan_history_isolation_and_delete():
    h1, h2 = signup("u1@test.com"), signup("u2@test.com")
    r = c.post("/api/scan/url", json={"url": "http://paypal-verify-123.xyz/login?token=SECRET"}, headers=h1); assert r.status_code == 200
    d = r.json(); assert "SECRET" not in d["masked_input"] and d["signals"] and d["disclaimer"]
    assert c.get(f"/api/scan/{d['id']}", headers=h2).status_code == 404
    assert len(c.get("/api/history", headers=h2).json()) == 0
    assert len(c.get("/api/history", headers=h1).json()) == 1
    assert c.get("/api/stats", headers=h1).json()["total"] == 1
    assert c.delete(f"/api/scan/{d['id']}", headers=h2).status_code == 404
    assert c.delete("/api/history", headers=h1).json()["deleted"] == 1
def test_email_scan_and_validation():
    h = signup("e@test.com")
    r = c.post("/api/scan/email", json={"subject": "Alert", "body": "Dear customer, your account will be suspended within 24 hours. Confirm your password now."}, headers=h)
    assert r.status_code == 200 and r.json()["type"] == "email" and "http" not in r.json()["masked_input"]
    assert c.post("/api/scan/url", json={"url": "ftp://x.com"}, headers=h).status_code == 422
    assert c.post("/api/scan/url", json={"url": "http://x.com"}).status_code == 401
def test_admin_protection():
    h = signup("n@test.com")
    assert c.get("/api/admin/metrics", headers=h).status_code == 403
    assert c.get("/api/admin/metrics").status_code == 401
    t = c.post("/api/auth/login", json={"email": "admin@test.local", "password": "AdminPass1"}).json()["token"]
    r = c.get("/api/admin/metrics", headers={"Authorization": "Bearer " + t}); assert r.status_code == 200
    assert r.json()["total_users"] >= 1 and len(r.json()["models"]) == 2
def test_feedback():
    h = signup("f@test.com")
    assert c.post("/api/feedback", json={"rating": 5, "comment": "great"}, headers=h).status_code == 201
    assert c.post("/api/feedback", json={"rating": 9}, headers=h).status_code == 422
    assert c.post("/api/feedback", json={"rating": 4, "scan_id": 99999}, headers=h).status_code == 404
