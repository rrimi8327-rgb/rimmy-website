# Rimpa's portfolio website: guide for Claude

Portfolio of Rimpa, a graphic designer and video editor in New Delhi. Read this before changing anything.

- Live: https://rimmy-website.vercel.app
- Repo: https://github.com/rrimi8327-rgb/rimmy-website (public, so never commit private data, passwords or keys)

## Who you are working with

The owners are not technical and write in Hinglish. Reply in Hinglish with simple words, no jargon. They judge the work on the live site, so a change is finished only when it is live on Vercel and you have checked it there. Give them the live link at the end.

## How it is built

Plain HTML, CSS and JavaScript. No framework, no npm, no build step.

| File | What it holds |
|---|---|
| `index.html` | All content, one page |
| `styles.css` | All styles; colour and font variables are at the top |
| `script.js` | All behaviour, split by `/* ---- Name ---- */` comments |
| `assets/rimpa.png` | Hero cutout photo (transparent background) |
| `assets/rimpa-resume.pdf` | Resume behind the "Download my resume" buttons |
| `assets/graphic/` | Graphic Design posters |
| `assets/branding/` | Boult x Mustang presentation, 10 pages |

Preview locally: `python3 -m http.server 5173`, then open http://localhost:5173

## How to publish

Vercel deploys every push to `main` by itself in about a minute. There is nothing to run on Vercel.

- With git access: commit and push to `main`. If you can only push another branch, open a pull request and tell the owner it goes live after it is merged.
- Without git access: use https://github.com/rrimi8327-rgb/rimmy-website/upload/main in a browser where the owner is signed in. For a subfolder add its path, e.g. `/upload/main/assets/graphic`. Upload new images before the `index.html` that uses them.
- The owner does every login. Never ask for a password.
- Then open the live site with a fresh query (`/?v=123`) to get past the cache, and check the change there.

## Page order

Hero, About, What I do, Selected work, Experience, Skills, Design process (pinned, Premiere Pro style timeline), Video process (pinned horizontal filmstrip), Contact and socials, Footer.

## Work section

Four cards (`.cat-card`, `data-filter`): `video`, `digital`, `graphic`, `branding`. A card opens the full-screen `.work-panel`, which shows every `.project` with the matching `data-cat`. Counts on the cards are calculated by the script, so do not type them in.

To add work, copy an existing block inside `.work-grid` and change it:

- **Vertical YouTube Short:** `button.vthumb` with `data-yt="VIDEO_ID"`, thumbnail `https://i.ytimg.com/vi/VIDEO_ID/oar2.jpg`.
- **Normal 16:9 YouTube video:** the same, plus class `is-wide` on the article and `data-wide` on the button, thumbnail `maxresdefault.jpg`.
- **Instagram reel:** `button.vthumb` with `data-ig="POST_ID"`. It opens in the popup. Check that it really plays: a landscape video with a vertical cover breaks Instagram's own embed. For that case use an `a.vthumb` link to Instagram, as the Chhath Puja card does.
- **Poster:** save it in `assets/graphic/` and add an `article.design` to a `.design-row` (three per row). Set `--ar` to width divided by height so the row lines up. The full-size viewer picks it up by itself.
- **Presentation with many pages:** stack the pages under each other with no gaps, like a PDF, as in `.case-study`.

In Video Editing, six vertical videos fill one desktop row under two wide ones. If the number changes, check that the last row does not look broken.

## Contact

Every "Contact me" button (`data-mail`) emails rrimi8327@gmail.com. The HTML holds a Gmail compose link for computers, and `script.js` turns it into `mailto:` on phones. Change the address in the HTML only. "WhatsApp me" in the Contact section opens WhatsApp.

## Design rules the owners have asked for

- Black and purple with a modern glow. They rejected cream and red.
- One focal point per section. In the Work section only one card is lit at a time; four busy cards at once felt cluttered to them.
- The four category cards must not grow on hover, only glow.
- No "Everything" category.
- The site says "Rimpa", not "Rimmy".
- Do not list Canva in skills or in the resume.
- The phone in the hero photo must be fully visible and the cutout edges clean. Use photos they supply as they are.
- The glow behind the hero photo sits on the `.photo-glow` wrapper, not on the image. On the image, its fade mask cuts the glow into a hard line above the head.
- Correct spelling mistakes, and tell them when text inside a supplied image has one.

## Check before publishing

- Desktop (about 1440px) and phone (375px): no sideways scroll, no cut-off text.
- No errors in the browser console.
- Popups close with the X and with Esc, and the Back button closes the work panel.
- Reduced motion (`prefers-reduced-motion`) still shows all content.

## Still to do

- LinkedIn and Behance links: the owner has not sent them. Search `data-todo` in `index.html`; those links do nothing until `href` is filled in.
- The three Orion posters are phone screenshots with a small "AI" badge in the corner. Replace them if clean originals arrive.
- The Ambrane "Clicks" poster says "Clicks that keeps up with you"; it should be "keep". Replace it if a corrected file arrives.
- The Instagram cards have no cover photos yet.
