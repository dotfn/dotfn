# Nicolás

Forward Deployed Engineer & AI Developer | Full Stack Software Engineer | Product-Focused | Multimedia Design Background

I enjoy understanding problems, exploring solutions and building products that people actually use.

### Featured Project

**BondiMDP** (Co-Founder)
A public transport platform used by thousands of people in Mar del Plata.

→ https://www.bondimdp.com.ar

### Other Projects

- **lumus-control**: Desktop app to control WiZ smart lamps over UDP, local-only, built with Tauri (Mac, Windows, Linux) → https://lumus-control.vercel.app
- **brewmenu**: Menu bar app to monitor and update Homebrew packages on macOS → https://brewmenu.vercel.app

### Links

- Portfolio → https://dotfn.dev
- LinkedIn → https://linkedin.com/in/dotfn
- Contact → mailto:dotfn.contact@gmail.com

### Environment

Copy `.env.example` to `.env.local` (gitignored) for local development; on Vercel set the same names in Project Settings → Environment Variables.

| Variable | Used by | Without it |
|---|---|---|
| `GEMINI_API_KEY` | `app/api/ask` (Ask Nico, Google AI Studio free tier) | Curated answers from `data/assistant/qa.json` plus a contact handoff |
| `GEMINI_MODEL` (optional) | `app/api/ask` | `gemini-3.5-flash-lite` |
| `GITHUB_TOKEN` | `/api/github` contributions | Build-time snapshot (`data/github-snapshot.json`) |

---
![](https://komarev.com/ghpvc/?username=dotfn&label=Profile+views&color=blue)
