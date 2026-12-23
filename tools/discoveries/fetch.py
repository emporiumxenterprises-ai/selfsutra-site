"""Daily discoveries feed for the Bhagavad Gita app (Me tab).

Reads public RSS feeds and keeps stories about ancient India: archaeology, archaeoastronomy,
Vedic chronology, inscriptions, manuscripts, ancient DNA and similar.
Only the headline, source name, date and link are stored: no article text, summaries or images,
so nothing copyrighted is copied. The app opens the original article in the browser.
"""
import datetime as dt
import email.utils
import html
import json
import pathlib
import re
import urllib.request
import xml.etree.ElementTree as ET

OUT = pathlib.Path(__file__).resolve().parents[2] / "discoveries" / "feed.json"
KEEP = 80

# (source name, feed URL, needs an India word too?)
FEEDS = [
    ("ThePrint", "https://theprint.in/tag/indian-archaeology/feed/", False),
    ("Indian Express", "https://indianexpress.com/about/archaeology/feed/", False),
    ("PIB", "https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3", True),
    ("Nature", "https://www.nature.com/subjects/archaeology.rss", True),
    ("Phys.org", "https://phys.org/rss-feed/science-news/archaeology-fossils/", True),
    ("The Hindu", "https://www.thehindu.com/society/history-and-culture/feeder/default.rss", False),
    ("The Hindu", "https://www.thehindu.com/sci-tech/science/feeder/default.rss", True),
    ("ScienceDaily", "https://www.sciencedaily.com/rss/fossils_ruins/ancient_civilizations.xml", True),
    ("HeritageDaily", "https://www.heritagedaily.com/category/archaeology/feed", True),
    ("Arkeonews", "https://arkeonews.net/feed/", True),
]

TOPIC = re.compile(r"archaeolog|excavat|inscription|epigraph|copper plate|manuscript|sanskrit|vedic|rigveda|veda\b|"
                   r"mahabharat|ramayan|harappa|indus|saraswati|sarasvati|dholavira|rakhigarhi|lothal|keezhadi|"
                   r"ancient dna|genom|radiocarbon|carbon dat|astronom|temple|underwater|dwarka|megalith|"
                   r"stone age|neolithic|palaeolithic|paleolithic|toba|rock art|fossil|ancient", re.I)
INDIA = re.compile(r"india|indian|bharat|harappa|indus|ganga|ganges|gujarat|rajasthan|haryana|tamil|kerala|karnataka|"
                   r"maharashtra|odisha|bengal|bihar|punjab|kashmir|himalaya|deccan|sanskrit|vedic|asi\b|south asia", re.I)


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "selfsutra-discoveries/1.0 (+https://selfsutra.com)"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()


def text(el, *names):
    for n in names:
        x = el.find(n)
        if x is not None:
            if x.text and x.text.strip():
                return x.text.strip()
            if x.get("href"):
                return x.get("href")
    return ""


def date_of(s):
    if not s:
        return None
    try:
        return email.utils.parsedate_to_datetime(s).date().isoformat()
    except Exception:
        pass
    try:
        return dt.date.fromisoformat(s[:10]).isoformat()
    except Exception:
        return None


def loose(xml):
    """For feeds that aren't well-formed XML: pull items out with patterns."""
    s = xml.decode("utf-8", "replace")
    for block in re.findall(r"<item[\s>].*?</item>", s, re.S | re.I):
        def tag(n):
            m = re.search(r"<%s[^>]*>(.*?)</%s>" % (n, n), block, re.S | re.I)
            v = (m.group(1) if m else "").strip()
            return re.sub(r"^<!\[CDATA\[(.*)\]\]>$", r"\1", v, flags=re.S).strip()
        yield tag("title"), tag("link"), tag("pubDate")


def items(xml):
    try:
        root = ET.fromstring(xml)
    except ET.ParseError:
        yield from loose(xml)
        return
    atom = "{http://www.w3.org/2005/Atom}"
    for it in root.iter("item"):
        yield text(it, "title"), text(it, "link"), text(it, "pubDate", "{http://purl.org/dc/elements/1.1/}date")
    for it in root.iter(atom + "entry"):
        yield text(it, atom + "title"), text(it, atom + "link"), text(it, atom + "updated", atom + "published")


def clean(t):
    t = html.unescape(re.sub(r"<[^>]+>", "", t or "")).strip()
    return re.sub(r"\s+", " ", t)[:200]


def main():
    old = []
    if OUT.exists():
        try:
            old = json.loads(OUT.read_text(encoding="utf-8")).get("items", [])
        except Exception:
            old = []
    seen = {o["u"] for o in old}
    new = []
    today = dt.date.today().isoformat()
    for name, url, need_india in FEEDS:
        try:
            for title, link, when in items(get(url)):
                title = clean(title)
                if not title or not link.startswith("http") or link in seen:
                    continue
                if not TOPIC.search(title) or (need_india and not INDIA.search(title)):
                    continue
                seen.add(link)
                new.append({"t": title, "s": name, "d": date_of(when) or today, "u": link})
        except Exception as e:  # one feed failing must not stop the rest
            print(f"skip {name}: {e}")
    allx = sorted(new + old, key=lambda o: o["d"], reverse=True)[:KEEP]
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps({"updated": today, "items": allx}, ensure_ascii=False, indent=0), encoding="utf-8")
    print(f"{len(new)} new, {len(allx)} kept")


if __name__ == "__main__":
    main()
