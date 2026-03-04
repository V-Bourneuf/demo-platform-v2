# Okta Demo Platform v2

Visual companion app for Okta SE demos. Connects to your tenant **entirely through the browser** — no `.env` required.

## Quick Start

```bash
git clone <repo>
cd okta-demo-platform
npm install
npm run dev
```

Open **http://localhost:3000** → enter your Okta org URL + API token in the dialog.

> Credentials are stored in `sessionStorage` (cleared when you close the tab). Nothing is written to disk.

---

## What it includes

| View | Description |
|------|-------------|
| **Overview** | Aggregate stats — users, apps, policies, groups |
| **Users** | Universal Directory with source detection (AD / HR / CSV / Okta) |
| **Applications** | Integration catalog with SAML / OIDC / SWA / WS-Fed tags |
| **MFA Policies** | Auth policies, enrollment rules, and available authenticators |
| **System Logs** | Real-time event stream mapped to UD / SSO / LCM / AMFA phases |
| **Demo Flow** | Step-by-step UD → SSO → LCM → AMFA walkthrough with live logs |
| **UC1 — Centralized Identity** | Per-user attribute source map, lifecycle events |
| **UC2 — Workforce Agility** | JML flow, app access snapshot/diff, provisioning log |
| **UC3 — End-User Security** | Risk-based auth timeline, device signals, MFA events |

---

## Architecture

```
npm run dev
 ├── node server.js        (port 3001 — Express proxy)
 └── vite                  (port 3000 — React frontend)
```

Browser credentials are forwarded to the proxy as `x-okta-org` and `x-okta-token` headers — the token never leaves your machine.

---

## Creating an API Token

1. Admin Console → **Security → API → Tokens**
2. **Create Token** → name it "Demo Platform"
3. Paste the value in the app's connection dialog

Minimum scopes needed: `okta.users.read`, `okta.apps.read`, `okta.logs.read`, `okta.policies.read`, `okta.groups.read`
