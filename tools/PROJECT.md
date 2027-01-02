# Selfsutras: where things stand

Checked against the repo on 1 January 2027. Read this first in a new session, and update it after a big change.

## How the site is built
- Plain HTML, CSS and JavaScript on GitHub Pages. No framework, no build server, no accounts. A push to `main` goes live in about a minute.
- About 2,815 pages. Most are written by the scripts in `tools/` (`build_*.py`, `build_*.js`). Change the script, not the page.
- `/gita/` and `/ribhu/` are offline web apps. The Android app is **Kotlin and Jetpack Compose, not Flutter**, and lives on the MSI laptop.
- `content/manifest.json` sends new content to the Android app without a Play release.
- Sakha runs on the laptop: FastAPI, a cloud model first, local Ollama as backup, reached through ngrok. If the laptop is off, Sakha is offline and the apps use saved answers.

## The master prompt, part by part
| Part | State | Decision |
|---|---|---|
| Home page and menus | Working | Keep the look. Any redesign needs a preview first. |
| Sakha: sources, verse checks, hybrid search | Working | Keep. Next: stream the answer as it is written. |
| Akasha: 3D sky, 28 nakshatras, precession | Working | Keep. |
| Dating the Mahabharata or Ramayana | Not built | Skip. It needs a proper ephemeris and expert review, and dates are disputed. |
| Jyotish tools | Working | Next: show the ayanamsa and source on every result page. |
| Knowledge graph | **Started** | `/nakshatra/` joins deity, stars, Moon dates, names and Mahabharata clues. IDs in `content/nakshatra.json`. Same pattern next for the 9 grahas and 12 rashis. |
| Search across everything | **Built** | `/search/`. Runs in the browser. |
| Scripture library | Bhagavad and Ribhu Gita have pages; Avadhuta, Jivanmukta and Kapila only in the web app | Next: a page per chapter for those three. |
| Darshan | 8 Vrindavan and 8 Ashtavinayak temples | Add more only with your own or licensed pictures. |
| Books | Working | Keep. |
| SEO | Titles, descriptions, canonicals and sitemap in place | Added missing breadcrumb tags, and Gun milan and Mangal dosha to the sitemap. |
| Puranas, Agamas, Tantras, Brahma Sutras | Not on the site | Only from public-domain Sanskrit, with our own translation, one text at a time. |

## After adding pages
1. `node tools/build_nakshatra_pages.js 2028` for a new year's Moon dates.
2. `python3 tools/build_search_index.py` so search finds new pages.
3. Scripts that rebuild tool or date pages don't write the breadcrumb tag added by hand on 1 January 2027.

## Rules that stay
- Preview before publishing a visible change. Existing colours and fonts only.
- Our own translations. Never invent a verse, a source or a date.
- Keep astronomy (what is in the sky) apart from Jyotish (what tradition says it means).
- Respect for every community. No claims about living people.

Gita web app texts come from the Android app: run `python3 tools/sync_gita_app.py <app assets folder>`, then raise `V` in `gita/sw.js`. Screens added to match app 1.4.7 are in `gita/screens-new.js`.
