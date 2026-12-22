import pytest
from ml import predict, url_features as uf, email_text as et

def test_url_validation():
    assert not uf.validate_url("")[0]
    assert not uf.validate_url("ftp://x.com")[0]
    assert not uf.validate_url("http://a b.com")[0]
    assert uf.validate_url("https://github.com/x")[0]

def test_features_ip_and_at():
    f = uf.extract("http://192.168.1.5/paypal/login.php")
    assert f["is_ip"] == 1 and f["keyword_hits"] >= 1
    assert uf.extract("https://www.paypal.com@evil.xyz/a")["has_at"] == 1

def test_url_ordering():
    safe = predict.scan_url("https://github.com/docs/guide")
    bad = predict.scan_url("http://paypal-verify-123.xyz/login")
    assert bad["risk_score"] > safe["risk_score"]
    assert bad["category"].startswith("Phishing") and safe["category"].startswith("Safe")
    assert bad["signals"] and "disclaimer" in bad

def test_https_not_proof():
    r = predict.scan_url("https://secure.paypal.login-center.xyz/confirm/55")
    assert r["risk_score"] >= 35

def test_masking_redacts_query():
    m = predict.mask_url("https://a.com/p?token=SECRET123&x=1")
    assert "SECRET123" not in m and "[redacted]" in m

def test_email():
    bad = predict.scan_email("Security alert", "Dear customer, this is the PayPal security team. Your account will be suspended within 24 hours. Please confirm your password at http://paypal-help.xyz/login")
    ok = predict.scan_email("Meeting notes", "Hi team, the meeting notes from Tuesday are attached. Thanks")
    assert bad["risk_score"] > ok["risk_score"] and bad["category"].startswith("Phishing")
    assert any("Credential" in s for s in bad["signals"]) and bad["recommendations"]
    assert "http" not in bad["stored_preview"]

def test_empty_email_rejected():
    with pytest.raises(ValueError): predict.scan_email("x", "  ")
