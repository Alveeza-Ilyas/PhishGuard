# PhishGuard API (interactive docs at /docs when the server runs)
All routes except signup/login need `Authorization: Bearer <token>`.
| Method | Path | Notes |
|---|---|---|
| POST | /api/auth/signup, /api/auth/login | returns {token, user}; role is always "user" on signup |
| POST | /api/auth/logout | revokes the token |
| GET/PATCH/DELETE | /api/auth/me | profile, name/password change, delete account + data |
| POST | /api/scan/url | {url} -> scan result |
| POST | /api/scan/email | {subject, body} -> scan result |
| GET | /api/history?type=&category= | own scans only |
| DELETE | /api/history | delete all own scans |
| GET/DELETE | /api/scan/{id} | own scan only (404 otherwise) |
| GET | /api/stats | user dashboard numbers from the database |
| POST | /api/feedback | {rating 1-5, comment, scan_id?, correct?} |
| GET | /api/admin/metrics, /api/admin/users | admin only (403 otherwise) |
| DELETE | /api/admin/users/{id} | admin only |
Risk policy: URL score = 100*(0.7*model + 0.3*rules); email = 100*(0.8*model + 0.2*rules). 0-34 Safe, 35-69 Suspicious, 70-100 Phishing.
