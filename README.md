# Combox

An arcade game about clearing email. Made-up mail, real keyboard flow, a trance track that builds with your combo.

Open `index.html` in a browser. It is one self-contained page: no server, no account, no network. It never touches real mail.

## Hosting

Cloudflare Workers serves `index.html` as a static page. `wrangler.jsonc` is the setup, and `hosting/_headers` limits what the page may load. Run `npx wrangler dev` to try it locally. If the page ever needs to contact another site, allow that site in `hosting/_headers`.

## Keys

| Key | What it does |
| --- | --- |
| `E` | Done. Adds to the combo and relights the fuse |
| `#` | Trash |
| `!` | Spam. Scores the same as Done |
| `H` | Later. Moves it to the end of the list: no points, no combo, and the fuse keeps burning |
| `X`, `Shift+J`, `Cmd+A` | Select. `E` on a selection sets off a chain reaction |
| `R` | Reply. `Cmd+Enter` or the Send button sends it; counts triple |
| `S` | Star. Not a kill: each star adds a side to the shape and stacks effects |
| `Z` | Undo |
| `J` `K` | Move |

## Rules

- The fuse burns for 5 seconds plus the email's reading time. If it burns out, you drop one combo level and one star.
- A combo level comes every 5 emails: Killing Spree, Rampage, Dominating, Unstoppable, Godlike, Wicked Sick.
- Emails cleared within 1.5 seconds of each other are a multi-kill: Double, Multi, Mega, Ultra, Monster, Ludicrous, Holy Shit at 8 or more.

## Scores and settings

- The **Best** button in the top bar opens your ten best runs. A run is saved when you finish it, start over or leave the page, so unfinished runs count too.
- Once **Watch it play** takes over, the rest of that run stops counting.
- The fuse waits while the scores are open.
- Scores, sound and juice are kept in this browser only (`localStorage`, key `combox`).
- If you change the scoring, raise `RULES` in `src.html`. The board starts fresh, and the old scores stay stored under the old number.

## Change it

Edit `src.html`, then run `python3 build.py` (Python standard library only) to rebuild `index.html`.

- `voice/`: announcer clips, generated with the Kokoro text-to-speech model. `tools/make_voice.py` makes them again.
- `fonts/`: Departure Mono, Inter and Geist Mono, each with its license.

The combo names come from Unreal Tournament 2004 and the shape names from Super Hexagon. The sounds and voices are our own; nothing is copied from either game.

## License

[MIT](LICENSE). The fonts keep their own licenses, in `fonts/`.
