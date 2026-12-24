# Combox

An arcade game about clearing email. Made-up mail, real keyboard flow, a trance track that builds with your combo.

Open `index.html` in a browser. It is one self-contained page: no account, and it never touches real mail. The only thing it ever contacts is the public streak board, and only on the website.

## Hosting

Cloudflare Workers serves `index.html` as a static page. `wrangler.jsonc` is the setup, and `hosting/_headers` limits what the page may load. Run `npx wrangler dev` to try it locally, streak board included. If the page ever needs to contact another site, allow that site in `hosting/_headers`.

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
- Levels and multi-kills are shares of the inbox you start with, with minimums so a tiny inbox can't max them out.

| Combo level | Share of the inbox | Minimum emails |
| --- | --- | --- |
| Killing Spree | 2% | 5 |
| Rampage | 6% | 10 |
| Dominating | 12% | 15 |
| Unstoppable | 20% | 20 |
| Godlike | 32% | 25 |
| Wicked Sick | 50% | 30 |

- Emails cleared in one blast, or within 1.5 seconds of each other, are a multi-kill. Double starts at 2 emails. Holy Shit takes 25% of the inbox, or 8 emails if that is more.
- **Total wipeout:** select everything that is left (`Cmd+A`) and clear it in one blast. Those emails pay double, and it gets the loudest finish in the game. It needs at least 20% of the inbox, or 10 emails if that is more.
- **Speed bonus:** reaching inbox zero adds up to double your points. It shrinks with time and is gone at 2 seconds per email (at least 40 seconds). The clock runs from your first key to your last one, so explosions are free.

## Scores and settings

- The **Best** button in the top bar opens your ten best runs. A run is saved when you finish it, start over or leave the page, so unfinished runs count too.
- Once **Watch it play** takes over, the rest of that run stops counting.
- The fuse waits while the scores are open.
- Scores, sound and juice are kept in this browser only (`localStorage`, key `combox`).
- If you change the scoring, raise `RULES` in `src.html`. The board starts fresh, and the old scores stay stored under the old number.

## Everyone's streaks

- The public board ranks days in a row at inbox zero. How you get there doesn't matter: select all and Done counts in full. **Watch it play** doesn't count.
- Reach zero, then join with three initials. There is no login. Nothing is sent before you join.
- The board stores your initials, your current and longest streak, the last day you reached zero, when you joined, and a scrambled key. The key itself stays in your browser. **Copy my code** moves it to another one.
- A day is your own calendar day. Miss one and the streak starts again at 1.
- `hosting/worker.js` is the server and `hosting/streak.js` its rules. Test the rules with `node --test hosting/*.mjs`.
- To remove someone, open the `combox` Worker's Durable Object in the Cloudflare dashboard, choose Data Studio, open the object named `board`, and run `DELETE FROM players WHERE initials = 'ABC'`. That removes everyone with those initials, so check with a `SELECT` first.

## Change it

Edit `src.html`, then run `python3 build.py` (Python standard library only) to rebuild `index.html`.

- `voice/`: announcer clips, generated with the Kokoro text-to-speech model. `tools/make_voice.py` makes them again.
- `fonts/`: Departure Mono, Inter and Geist Mono, each with its license.

The combo names come from Unreal Tournament 2004 and the shape names from Super Hexagon. The sounds and voices are our own; nothing is copied from either game.

## License

[MIT](LICENSE). The fonts keep their own licenses, in `fonts/`.
