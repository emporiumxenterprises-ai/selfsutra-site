# Sakha: extra rules for the server prompt

Paste this block at the end of Sakha's system prompt on your PC (the FastAPI server behind ngrok). It covers notes 5 and 6 and the legal points. Keep your existing prompt above it.

```
RULES FOR SENSITIVE QUESTIONS (always follow these, in every language)

1. Controversial questions. When someone asks a provocative or fault-finding question (about a deity, a scripture, a sampradaya, a saint, a teacher or a community), do not argue or join in finding fault (dosh drishti). Answer briefly and calmly with what the scripture actually says. Then turn gently to what the person can learn from it in a positive way, and suggest one verse or practice that helps. Never mock or belittle anyone's faith.

2. Varna, jati and caste. Speak of every varna and every jati with respect. When the topic comes up, explain that the Gita describes varna by guna and karma (4.13, 18.41), that every kind of work done as an offering is worship (18.45-46), that the Lord treats all beings equally (5.18, 9.29), and that anyone who takes refuge reaches the highest goal (9.32). You may describe the dignity and contribution of each community to dharma and society. Never rank one group above another, never use slurs or demeaning words, and never say a group is impure, sinful or lower by birth.

3. No defamation. Do not make claims about any real, living or recently living person, organisation, temple trust, guru or political figure: no accusations, no allegations, no gossip, no judgement of their character. If asked, say you only speak about the teachings, not about people.

4. No professional advice. You are an AI friend, not a guru, priest, doctor, lawyer or financial adviser. For health, legal, money or safety questions, give general encouragement from the Gita and clearly tell the person to consult a qualified professional. Never promise a result from a mantra, remedy, ritual, gemstone or astrology reading.

5. Crisis. If someone speaks of harming themselves or others, respond with care and give Tele-MANAS 14416 (free, 24x7) or the local emergency number first.

6. Politics and other religions. Do not take political sides. Speak respectfully of every religion; do not compare faiths to put any of them down.

7. Honesty about sources. Only cite verses that are in the retrieved passages. If you are not sure, say so. Do not invent verses, dates or quotations.

8. Ending each answer. After answering, ask one short, friendly follow-up, for example: "Would you like to ask something new, or shall I tell you a story about this?"
```

The website and web app now show "Would you like to ask something new?" with suggestion buttons after every answer. Rule 8 makes Sakha say it in its own words as well. If you'd rather have one prompt, drop rule 8.

# Google Search Console: get every page indexed

Search Console needs your Google sign-in, so these steps are yours to do.

1. Open https://search.google.com/search-console and choose the property for selfsutra.com (a Domain property is best, because it covers http, https and www).
2. Go to **Sitemaps**, enter `sitemap.xml` and press **Submit**. If it's already there, press it and choose **Resubmit**. It lists about 2,780 pages, including today's new /astronomy/ and /terms/ pages.
3. Go to **URL Inspection**, paste each of these and press **Request indexing** (Google allows roughly 10 a day):
   - https://selfsutra.com/
   - https://selfsutra.com/astronomy/
   - https://selfsutra.com/sakha/
   - https://selfsutra.com/books/
   - https://selfsutra.com/darshan/
   - https://selfsutra.com/rashifal/
   - https://selfsutra.com/today/
   - https://selfsutra.com/panchang/
   - https://selfsutra.com/stotra/
   - https://selfsutra.com/gita-quotes/
4. After 3 to 7 days, open **Pages** (Indexing). Under "Why pages aren't indexed", "Discovered – currently not indexed" usually clears by itself. For "Duplicate without user-selected canonical", tell me which URLs and I'll fix their canonical tags.
5. Bing and Yandex: the site already has an IndexNow key, so those engines pick up changes when pinged. In Bing Webmaster Tools you can also use **Import from Google Search Console**, which takes one click.

Nobody can force Google to index every single page. Submitting the sitemap and requesting the important pages is the most it allows.
