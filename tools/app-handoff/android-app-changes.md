# Bhagavad Gita Android app: changes to make

Use this with Claude on the laptop that has the app's project folder. Every item below is already built and live on the website version (selfsutra.com/gita). The website code is in the GitHub repo **emporiumxenterprises-ai/selfsutra-site**, so Claude can copy the logic and data from there instead of starting again. Keep the app's own look: existing fonts and colours only, and show a preview before changing any layout.

## Sakha (AI tab)
1. **Keep the chat for 5 minutes after leaving the tab, then delete it.** Save the chat when the tab is left or the app goes to the background, and restore it if the user is back within 5 minutes. Website version: `gita/screens-ai.js` (saveChat, CHAT_KEEP, chatLeftAt).
2. **Loading dots.** While Sakha is answering, show three dots that fade in and out one after another, next to "Sakha is thinking". Website: the `.sk-dots` style in `gita/screens-ai.js`.
3. **After each answer, ask "Would you like to ask something new?"** Show three suggestion buttons plus "✎ Ask a new question", which focuses the input box. Website: `nextAsk()` and `followUps` in `gita/screens-ai.js`.
4. **More engagement.** Add a share button on each answer. Repeat questions are answered from the phone for 24 hours with no server call, and the request gives up after 45 seconds and shows the offline answer.
5. **Remove the Raasleela card from the AI tab.** Already done over the air: `content/app_extra.json` v5 no longer has the "rasa" leela. If the app's own built-in copy still has it, remove it there too.
6. **Answer rules on the Sakha server** (controversial questions, respect for every varna and jati, no defamation). Paste the rules from "Sakha rules and Search Console steps.md" into the server prompt.

## Akasha tab
7. **Hindi and Marathi for the newer items:** the Toba story and the labels "Mahabharata war begins" and "Ram–Ravan war" (find the exact English strings in the app). The translations are in the repo's `gita/ui_strings.json`: search for "Toba", "Mahabharata war" and "Rama–Ravana war". Add them to the app's `assets/ui_strings.json`.
8. **Add the Ribhu Gita app's Kaala tab inside Akasha:** a card "Rings of time, from a blink to a day of Brahma" that opens the Kaal screen. The Mahakala rings, the six units and the current muhurta are translated into all three languages, with Gita 8.17 in place of the Ribhu verse. Website: `gita/kaal.js` and the Kaal card in `gita/screens-akash.js`.

## Gita tab and texts
9. **Avadhuta Gita (8 chapters, 271 verses) and Jivanmukta Gita (23 verses).** The data is ready in the app's format: `gita/avadhuta.json` and `gita/jivanmukta.json` in the repo, with Sanskrit, transliteration, English/Hindi/Marathi meanings and a takeaway per verse. Add them to the Gita chooser next to Kapila Gita.
10. **Every Gita gets its own quiz, verse of the day and progress automatically.** The quiz asks you to match a verse to its takeaway, or to its chapter. Website: `gita/screens-more.js`. A new Gita should only need its JSON file plus one entry.
11. **Shabdartha format:** each Sanskrit word, then its English name in brackets, then a dash, then the meaning. Example: `भूः (bhuh) — पृथ्वी`.
12. **Gita 9.32, Hindi and Marathi:** replace "पाप-योनि / पापयोनी" with the respectful wording now in the repo's `gita/gita.json`.

## Me tab
13. **Books:** add a "Books by Selfsutras" shelf with the Google Play books (The Golden Lid, The Blade of Grass, The Upside-Down Tree, The Glimmer Practice) and the Kindle series (Ribhu Gita, Taoist, Stoic, Way of the Koan), with store links. Website: `MY_BOOKS` in `gita/screens-main.js`.

## Legal
14. Check the whole app for anything that could bring a legal claim. Make sure the About & legal page and the AI disclaimer match the new terms page at selfsutra.com/terms: AI friend, not a guru; no guarantees; respect for every community; takedown contact selfsutras@gmail.com.

When it's done: bump the version code, build the signed AAB and upload it to closed testing.
