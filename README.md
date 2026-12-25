# Combox

An arcade game about clearing email. Made-up mail, real keyboard flow, and music that gets faster and harder with your combo.

Open `index.html` in a browser. It is one self-contained page with a made-up inbox, and it needs no account. On the website, it contacts only the public streak board and [Cloudflare’s visit counter](#analytics). You can also [play with your real Gmail](#real-gmail), which is off until you connect it.

## Hosting

Cloudflare Workers serves `index.html` as a static page. `wrangler.jsonc` is the setup, and `hosting/_headers` limits what the page may load. Run `npx wrangler dev` to try it locally, streak board included. If the page ever needs to contact another site, allow that site in `hosting/_headers`.

The page may run one script: its own. Each build, `tools/stamp.mjs` writes that script's fingerprint (SHA-256) into the policy in place of `SCRIPT_HASH`, and the browser refuses any other inline script, so code that slipped in from an email would not run. Two things follow:

- Don't put `onclick=` and the like in the HTML. Set handlers from the script. The build stops if it finds one.
- Cloudflare must serve the page byte for byte. Leave Rocket Loader, Auto Minify and Email Address Obfuscation off for combox.email, or the fingerprint stops matching and the game won't start.

## Public pages

`hosting/about.html` and `hosting/privacy.html` are served at `/about` and `/privacy`. Google's review of the Gmail permission relies on both, so update them whenever the game reads, stores or sends something new.

## Real Gmail

The first screen offers **Add your Gmail account** or **Play demo**. Any Google account can sign in, but only at combox.email. Until Google finishes reviewing the Gmail permission, it shows an "unverified app" warning first and allows 100 people in total.

- **Private:** your browser talks straight to Google. Sign-ins stay in memory and are gone when the tab closes, and no mail is stored or sent anywhere else.
- **Undo after the round:** the browser keeps a record of every change made in Gmail (`localStorage`, key `combox-log`): the account, the action, the time, and Gmail's IDs for the conversations and messages. It never holds a sender, subject or any text. `Z` on the end screen, or with nothing left to undo in the round, reverses the newest change in it and loads the round again. Entries last 30 days, which is how long Gmail keeps Trash and Spam, and **Leave Gmail** deletes the record. If you change what it stores, update `hosting/privacy.html`.
- **Rounds:** a round is your newest 250 inbox conversations. The next round loads the ones after that.

| Key | What it does in Gmail |
| --- | --- |
| Done | Archives |
| Trash, Spam | Moves the conversation's inbox messages to Trash or Spam |
| Star | Adds or removes the star |
| Later | Nothing. It only reorders the list, so the email stays in your inbox |
| Undo | Reverses Done, Trash and Spam, newest first. It keeps going past the round, and still works on your next visit |

- Replying isn't built yet, and **Watch it play** is off, so it can never act on real mail.
- **Add account** plays several accounts at once, one bar each, next to the labels.
- Google signs you out after about an hour. The game keeps your changes and saves them when you sign in again.
- Google sign-in doesn't work on a local copy. The demo does, and tests use a stand-in for Google.

## Keys

| Key | What it does |
| --- | --- |
| `E` | Done. Adds to the combo and relights the fuse |
| `#` | Trash |
| `!` | Spam. Scores the same as Done |
| `H` | Later. Moves it to the end of the list: no points, no combo, and the fuse keeps burning |
| `X`, `Shift+J` | Select. `E` on a selection sets off a chain reaction |
| `R` | Reply. `Cmd+Enter` or the Send button sends it; counts triple |
| `S` | Star. Not a kill: each star adds a side to the shape and stacks effects. Six make a hexagon. Try a seventh |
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
- **Total wipeout:** select everything that is left and clear it in one blast. Those emails pay double, and it gets the loudest finish in the game. It needs at least 20% of the inbox, or 10 emails if that is more.
- **Speed bonus:** reaching inbox zero adds up to double your points. It shrinks with time and is gone at 2 seconds per email (at least 40 seconds). The clock runs from your first key to your last one, so explosions are free.
- The music starts at 130 BPM and gains 10 with each combo level, up to 190 at Wicked Sick. It keeps climbing past that, to 220. A total wipeout goes straight to 220.
- The track changes as it speeds up: trance, drum & bass from Dominating, hardcore from Godlike, breakcore past Wicked Sick, and metal for a total wipeout. Tracks share one clock and one set of chords, so each blends into the next over two bars. A big blast cuts straight to the new track on the drop.
- Every level has its own backdrop.

## Scores and settings

- The **Best** button in the top bar opens your ten best runs. A run is saved when you finish it, start over or leave the page, so unfinished runs count too.
- Once **Watch it play** takes over, the rest of that run stops counting.
- The fuse waits while the scores are open.
- Scores, sound and juice are kept in this browser only (`localStorage`, key `combox`).
- If you change the scoring, raise `RULES` in `src.html`. The board starts fresh, and the old scores stay stored under the old number.

## The bars across the top

- Every account has a bar, and so does every label with more than 10 emails when the round starts. Label names have a box around them, like the tags on the emails.
- An email fills its account's bar and one bar for each of its labels. If two accounts use the same label name, they share that bar.
- Smaller labels get no bar, but their mail still counts in its account. The row holds nine bars, or five on a phone, so if more labels qualify, the biggest win.
- Click a bar to focus on it: the list shows only that mail and the bar grows. Click it again, or **All mail**, to go back.
- Focusing never touches the combo, the score or the fuse.

## Change it

Edit `src.html`, then run `python3 build.py` (Python standard library only) to rebuild `index.html`.

- `voice/`: announcer clips, generated with the Kokoro text-to-speech model. `tools/make_voice.py` makes them again.
- `hosting/favicon.svg`: the tab icon. `tools/make_icon.py` draws it again, with the other sizes. In the game it shatters and rebuilds itself on every clear. Browsers that ignore icon changes, such as Safari, show it still.
- `fonts/`: Departure Mono, Inter and Geist Mono, each with its license.

The combo names come from Unreal Tournament 2004. The sounds and voices are our own; nothing is copied from that game or from Super Hexagon.

The stars are a homage to [Super Hexagon](https://superhexagon.com) by Terry Cavanagh: the shape names, the walls closing in, the little triangle that always finds the gap, and a "Super Hexagon mode" flag while any star is lit. Go and play it.

## Everyone's streaks

- The public board ranks days in a row at inbox zero. How you get there doesn't matter: select all and Done counts in full. **Watch it play** and real Gmail inboxes don't count.
- Reach zero, then join with three initials. There is no login. Nothing is sent to the board before you join.
- The board stores your initials, your current and longest streak, the last day you reached zero, when you joined, and a scrambled key. The key itself stays in your browser. **Copy my code** moves it to another one.
- A day is your own calendar day. Miss one and the streak starts again at 1.
- `hosting/worker.js` is the server and `hosting/streak.js` its rules. Test the rules with `node --test hosting/*.mjs`.
- One network can make about 30 board requests a minute and join 10 times an hour. The first limit is `ratelimits` in `wrangler.jsonc`, the second is in `hosting/worker.js`. Refused requests never reach the database, but they still count toward Cloudflare's daily allowance.
- To remove someone, open the `combox` Worker's Durable Object in the Cloudflare dashboard, choose Data Studio, open the object named `board`, and run `DELETE FROM players WHERE initials = 'ABC'`. That removes everyone with those initials, so check with a `SELECT` first.

## Analytics

Cloudflare Web Analytics counts visits. Cloudflare adds its script to the live pages itself, so there is nothing for it in this repo except the permission in `hosting/_headers`. It uses no cookies, and it must never be sent anything from Gmail. The numbers are in the Cloudflare dashboard under Web Analytics.

## License

[MIT](LICENSE). The fonts keep their own licenses, in `fonts/`.
