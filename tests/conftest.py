import os, sys, pathlib, tempfile
ROOT = pathlib.Path(__file__).resolve().parent.parent; sys.path.insert(0, str(ROOT))
_tmp = tempfile.mkdtemp()
os.environ.update(DATABASE_URL=f"sqlite:///{_tmp}/test.db", ADMIN_EMAIL="admin@test.local", ADMIN_PASSWORD="AdminPass1",
                  SECRET_KEY="test-secret", RATE_AUTH_PER_MIN="1000", RATE_SCAN_PER_MIN="1000")
