import os, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
def _load_env():
    f = ROOT / ".env"
    if f.exists():
        for line in f.read_text().splitlines():
            if line.strip() and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1); os.environ.setdefault(k.strip(), v.strip())
_load_env()
SECRET_KEY = os.environ.get("SECRET_KEY", "dev-only-insecure-key-change-me")
DATABASE_URL = os.environ.get("DATABASE_URL", f"sqlite:///{ROOT / 'phishguard.db'}")
ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "admin@phishguard.local")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "ChangeThisAdminPass1")
TOKEN_MINUTES = int(os.environ.get("ACCESS_TOKEN_MINUTES", "60"))
RATE_LIMIT_ENABLED = os.environ.get("RATE_LIMIT_ENABLED", "true").lower() == "true"
CORS_ORIGINS = [o.strip() for o in os.environ.get("CORS_ORIGINS", "http://localhost:5173").split(",")]
