# Building the Fence

An AP Literature final project on August Wilson's *Fences*.
Topic 7: Identity and Masculinity.

The site is a set model of the Maxson yard. Scrolling builds the fence one board at a time while the nine "innings" work through the project: the question and thesis, the evidence, the characters, Troy's contradiction, Wilson's craft, the two sides of the fence, the real-world connection, the FRQ 3 paragraph, and our individual reflections. At the end, the gate opens.

## Run it

```bash
npm install
npm run dev      # local preview
npm run build    # production build in dist/
```

## Edit the words

Every sentence on the site is in [`src/content.js`](src/content.js). Change the text there and the page follows.

- Group names and class period: `project.members` and `project.classPeriod`
- Individual reflections: `reflection.responses` (one entry per person, three answers each)

## Use your own voices

The narrator and the four character lines are audio files in `public/voice`. They are synthesized with the open-source Kokoro model. To use your own recordings, record each line and save it over the file with the same name:

- `line-troy.mp3`, `line-cory.mp3`, `line-rose.mp3`, `line-gabriel.mp3` (the text of each is in `voice.lines` in `src/content.js`)
- `dir-<section>.mp3` for the narrator's stage directions, and `closing.mp3` for the last line

## How it is put together

| Path | What it does |
| --- | --- |
| `src/content.js` | All copy |
| `src/render.js` | Turns the copy into page sections |
| `src/main.js` | Scroll, scoreboard, interactions, opening and closing sequences |
| `src/stage/shots.js` | One camera position, light, and blocking per section |
| `src/stage/yard.js` | The house, porch, tree and props |
| `src/stage/fence.js` | The fence, as a function of scroll |
| `src/stage/figures.js` | The peg figures |
| `src/stage/sky.js` | Sky, skyline, dust, and the light behind the gate |
| `src/audio.js` | Sound effects and voice playback (off unless you turn it on) |
| `public/textures` | Pine and brick photographs from the three.js examples library |
| `public/voice` | Narration and character lines |

Built with Vite, Three.js, postprocessing, n8ao, GSAP and Lenis. Image-based lighting uses a Poly Haven HDRI (CC0) from the pmndrs assets package.

## Sources

Listed in the site's program notes (the last section).
