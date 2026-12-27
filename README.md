# Fieldline Academy

Offline cybersecurity learning academy — no install, no API keys.

**Repo:** [github.com/vignesh232/fieldline-academy](https://github.com/vignesh232/fieldline-academy)

## What is this

Twenty lessons from **EDR** to **SOC 2**, written in plain language with Monday stories and interview answers. Scenario drills. Four agents (Lumen, Pylon, Sable, Atlas) that search four local shelves (controls, frameworks, scenarios, interviews) before answering.

## How to use

1. Open **`index.html`** in any modern browser (or clone the repo and open that file).
2. **GitHub Pages:** Settings → Pages → Deploy from branch `main` / root. Then visit `https://vignesh232.github.io/fieldline-academy/`.

Progress (opened lessons, drill scores, chats) is stored in the browser (`localStorage`).

### Files

| File | Role |
|------|------|
| `index.html` | UI shell |
| `lessons-a.js` / `lessons-b.js` | 20 lessons + families |
| `curriculum-rest.js` | Quizzes, agents, mix-ups |
| `app.js` | Multi-RAG, drills, evolution UI |

## Topics

EDR · XDR · DLP · Firewall · NGFW · WAF · Honeypot · IDS · IPS · Cryptography · ACLs · Load balancers · Cluster failover · IAM · PAM · 3FA · NIST CSF 2.0 · MITRE ATT&CK · ISO/IEC 27001:2022 · SOC 2

## Agents

| Agent | Role |
|-------|------|
| Lumen | Doubt solver — everyday words, then the real term |
| Pylon | Interview coach — questions and strong answers |
| Sable | Scenario trainer — workplace next moves |
| Atlas | Framework mapper — NIST / MITRE / ISO / SOC 2 |

## Honest limits

Agents answer from the curriculum in this repo (public frameworks + lessons). They do not call a live model and do not crawl the web or dark web. Hourly evolution reweights teaching from drill misses.

## License

Curriculum text is for learning. Use and share freely for education.
