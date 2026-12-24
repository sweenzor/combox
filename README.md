# Combox

An arcade game about clearing email. Made-up mail, real keyboard flow, a trance track that builds with your combo.

Open `index.html` in a browser. It is one self-contained page: no server, no account, no network. It never touches real mail.

## Keys

| Key | What it does |
| --- | --- |
| `E` | Done. Adds to the combo and relights the fuse |
| `#` | Trash |
| `X`, `Shift+J`, `Cmd+A` | Select. `E` on a selection sets off a chain reaction |
| `R` | Reply. `Cmd+Enter` or the Send button sends it; counts triple |
| `S` | Star. Not a kill: each star adds a side to the shape and stacks effects |
| `Z` | Undo |
| `J` `K` | Move |
| `F` | Focus on this email's bar, and again to see everything |
| `B` | Switch the bars between accounts and labels |

## Rules

- The fuse burns for 5 seconds plus the email's reading time. If it burns out, you drop one combo level and one star.
- A combo level comes every 5 emails: Killing Spree, Rampage, Dominating, Unstoppable, Godlike, Wicked Sick.
- Emails cleared within 1.5 seconds of each other are a multi-kill: Double, Multi, Mega, Ultra, Monster, Ludicrous, Holy Shit at 8 or more.

## The bars across the top

- Each bar is an account or a label. `B`, or the **Bars** button, switches between them.
- Click a bar, or press `Option+1` to `Option+9`, to focus on it: the list shows only that mail and the bar grows. Click it again, or press `F` or `Option+0`, to go back.
- An email with several labels fills every one of its bars. The biggest labels get their own bar, and the rest share "Everything else" with unlabelled mail.
- Switching or focusing never touches the combo, the score or the fuse.

## Change it

Edit `src.html`, then run `python3 build.py` (Python standard library only) to rebuild `index.html`.

- `voice/`: announcer clips, generated with the Kokoro text-to-speech model. `tools/make_voice.py` makes them again.
- `fonts/`: Departure Mono, with its license.

The combo names come from Unreal Tournament 2004 and the shape names from Super Hexagon. The sounds and voices are our own; nothing is copied from either game.
