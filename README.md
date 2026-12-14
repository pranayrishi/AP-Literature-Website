# Building the Fence

An AP Literature final project on August Wilson's *Fences*.
Topic 7: Identity and Masculinity.

The site is a model of the Maxson yard. Scrolling builds the fence one board at a time while the page works through the project worksheet: introduction and central argument, evidence, character analysis, character complexity, dramatic and literary choices, the fence, the FRQ 3 paragraph, and the individual reflections. At the end, the gate opens.

## Run it

```bash
npm install
npm run dev      # local preview
npm run build    # production build in dist/
```

## Edit the words

The group's writing is in [`src/group.json`](src/group.json), taken as written from the project worksheet. Change the text there and the page follows. [`src/content.js`](src/content.js) arranges it into scenes and holds the short interface labels.

## Voices

Each evidence scene and each side of the fence has one spoken line: the line from the play that the group quotes in that part of its writing. The audio files are in `public/voice` (`quote-<scene>.mp3`) and are synthesized with the open-source Kokoro model. To use your own recordings, save them over the files with the same names.

To turn a single line into a short exchange, open [`src/dialogue.json`](src/dialogue.json) and type the extra lines from the book into the empty `"text"` slots for that scene. Lines play in the order listed, each over the figure who speaks it. A typed line is read by the device's built-in voice unless you add a recording named `line-<scene>-<number>.mp3` (for example `line-ev-1-1.mp3` for the first line of Moment 1).

## How it is put together

| Path | What it does |
| --- | --- |
| `src/group.json` | The group's writing |
| `src/content.js` | Arranges the writing into scenes; interface labels |
| `src/render.js` | Turns the copy into page sections |
| `src/main.js` | Scroll, scoreboard, interactions, opening and closing sequences |
| `src/stage/shots.js` | One camera position, light, and blocking per section |
| `src/stage/yard.js` | The house, porch, tree and props |
| `src/stage/fence.js` | The fence, as a function of scroll |
| `src/stage/figures.js` | The figures |
| `src/stage/sky.js` | Sky, skyline, dust, and the light behind the gate |
| `src/audio.js` | Sound effects and voice playback (off unless you turn it on) |
| `public/textures` | Pine and brick photographs from the three.js examples library |
| `public/voice` | Narration and character lines |

Built with Vite, Three.js, postprocessing, n8ao, GSAP and Lenis. Image-based lighting uses a Poly Haven HDRI (CC0) from the pmndrs assets package.

## Sources

Listed in the site's program notes (the last section).
