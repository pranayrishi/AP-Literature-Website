// The group's writing lives in group.json, taken as written from the project worksheet.
// This file only arranges it into scenes and holds the short labels of the interface.
import G from './group.json';
import D from './dialogue.json';

export const project = {
  play: 'Fences',
  author: 'August Wilson',
  title: 'Building the Fence',
  topic: G.question.topic,
  course: 'AP Literature final project',
  members: G.reflections.map((r) => r.name),
};

// Section names follow the headings of the project worksheet.
export const innings = [
  { n: 1, name: 'Introduction and Central Argument' },
  { n: 2, name: 'Evidence' },
  { n: 3, name: 'Character Analysis' },
  { n: 4, name: 'Character Complexity' },
  { n: 5, name: 'Dramatic and Literary Choices' },
  { n: 6, name: 'The Fence' },
  { n: 7, name: 'FRQ 3' },
  { n: 8, name: 'Individual Reflection' },
];
export const lastInning = { n: innings.length + 1, name: 'The gate' };

export const hero = { cue: 'Scroll to build the fence' };

export const question = {
  heading: G.question.topic,
  topicLabel: 'Our assigned topic',
  centralLabel: 'Our central question',
  central: G.question.central,
  whyLabel: 'Why is this question important to understanding the play?',
  why: G.question.why,
};

// The table is read cell by cell: four header cells, then three rows of four.
const cells = G.concepts_cells;
export const concepts = {
  heading: 'Concepts of Masculinity',
  head: cells.slice(0, 4),
  rows: [cells.slice(4, 8), cells.slice(8, 12), cells.slice(12, 16)],
};

export const thesis = { label: 'Thesis', text: G.thesis };

// A line counts as quoted when the group put it in quotation marks in their own writing.
const quoted = (text) => {
  const m = text.match(/“([^”]+)”/);
  return m ? m[1].replace(/[,.]$/, '') : '';
};
const pageAfterQuote = (text) => {
  const m = text.match(/”[^(]{0,80}\((\d+)\)/);
  return m ? m[1] : '';
};

const evKeys = ['ev-1', 'ev-2', 'ev-3', 'ev-4'];
const evSpeakers = ['troy', 'troy', 'lyons', 'cory'];
export const evidence = G.moments.map((m, i) => ({
  id: evKeys[i],
  call: `Moment ${m.n}`,
  where: m.where,
  heading: m.title,
  happens: m.evidence,
  matters: m.commentary,
}));

export const characters = [
  { id: 'troy', name: 'Troy Maxson', rows: G.troy },
  { id: 'cory', name: 'Cory Maxson', rows: G.cory },
];

export const complexity = {
  id: 'lyons',
  name: G.complexity_name || 'Lyons Maxson',
  role: 'Character complexity',
  qa: G.complexity,
};

const craftKeys = ['craft-1', 'craft-2'];
export const craft = G.craft.map((c, i) => ({
  id: craftKeys[i],
  call: `Dramatic Choice #${i + 1}`,
  choice: c.name,
  rows: [
    { k: 'Specific Moment from the Play', v: c.moment },
    { k: 'How does Wilson use this choice?', v: c.how },
    { k: 'What does this choice reveal about the play’s larger meaning?', v: c.reveals },
  ],
}));

export const fence = {
  sides: [
    {
      id: 'inside',
      button: 'Stand inside the yard',
      call: 'Our First Interpretation of the Fence',
      name: 'Protection',
      claim: G.fence.first,
      evidence: G.fence.firstEvidence,
    },
    {
      id: 'outside',
      button: 'Stand outside it',
      call: 'Our Second Interpretation of the Fence',
      name: 'Exclusion',
      claim: G.fence.second,
      evidence: G.fence.secondEvidence,
    },
  ],
  evidenceLabel: 'Evidence from the Play',
  synthesisHeading: 'How do these competing interpretations make the symbol more complex?',
  synthesis: [G.fence.complex],
  line: 'On the fence line',
};

export const frq = {
  heading: 'FRQ 3',
  chosen: 'C',
  prompt: G.frq.prompt,
  paragraph: G.frq.paragraph,
};

export const reflection = {
  heading: 'Individual Reflection',
  questions: [
    { k: 'Question 1: Wilson’s Message' },
    { k: 'Question 2: Character Complexity' },
    { k: 'Question 3: The Title' },
  ],
  responses: G.reflections,
};

export const finale = {
  hold: 'Hold to open the gate',
  holdDone: 'The gate is open',
  walk: 'Walk the yard',
  leaveWalk: 'Leave the yard',
  walkHint: 'Drag to look around. Scroll or pinch to move closer.',
  restart: 'Return to the first board',
};

// ---------------------------------------------------------------------------
// The spoken lines. Each one is a line the group quotes from the play in the
// writing above; nothing here is invented. [scene, speaker, source text]
// ---------------------------------------------------------------------------
const spoken = [
  ...G.moments.map((m, i) => [evKeys[i], evSpeakers[i], m.evidence]),
  ['fence-inside', 'troy', G.fence.firstEvidence],
  ['fence-outside', 'troy', G.fence.secondEvidence],
];
// dialogue.json may place more lines around the quoted one. Lines the group has not
// typed in yet are left out, so a scene always has at least its quoted line.
export const exchanges = Object.fromEntries(
  spoken
    .map(([key, who, text]) => {
      const own = { who, text: quoted(text), page: pageAfterQuote(text), file: `quote-${key}` };
      const lines = (D[key] || [{ quoted: true }])
        .map((l, n) => (l.quoted ? own : { who: l.who, text: (l.text || '').trim(), page: l.page || '', file: `line-${key}-${n + 1}` }))
        .filter((l) => l.text);
      return [key, lines.length ? lines : [own]];
    })
    .filter(([, lines]) => lines[0].text)
);
export const exchangeUi = { play: 'Hear the line', playMany: 'Play the scene', stop: 'Stop', note: 'Quoted from the play' };

export const credits = {
  heading: 'Credits',
  company: 'Group 6',
  notes: [
    'The yard is drawn in the browser with three.js. Wood and brick textures come from the three.js examples, and the sky light from the @pmndrs/assets package.',
    'The spoken lines are read by synthetic voices (Kokoro).',
  ],
  works: [{ text: 'Wilson, August. Fences.' }],
};
