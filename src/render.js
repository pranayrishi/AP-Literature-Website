import * as C from './content.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const paras = (list, cls = 'r') => list.map((p) => `<p class="${cls}">${esc(p)}</p>`).join('');
const inning = (n) => {
  const i = C.innings.find((x) => x.n === n);
  return `<p class="inning r"><span class="inning__n" aria-hidden="true">${n}</span><span class="inning__name"><span class="vh">Part ${n}: </span>${esc(i.name)}</span></p>`;
};
const rows = (list) =>
  `<dl class="rows">${list.map((r) => `<div class="row r"><dt>${esc(r.k)}</dt><dd>${esc(r.v)}</dd></div>`).join('')}</dl>`;

// A line the group quotes from the play, spoken by the figure in the yard.
const line = (key) => {
  const lines = C.exchanges[key];
  if (!lines) return '';
  const pages = [...new Set(lines.map((l) => Number(l.page)).filter(Boolean))].sort((a, b) => a - b);
  const cite = !pages.length ? '' : pages.length === 1 ? `, p. ${pages[0]}` : `, pp. ${pages[0]}-${pages[pages.length - 1]}`;
  const label = lines.length > 1 ? C.exchangeUi.playMany : C.exchangeUi.play;
  return `<div class="exchange r">
     <button class="btn exchange__btn" type="button" data-exchange="${key}" data-label="${esc(label)}">${esc(label)}</button>
     <p class="exchange__note">${esc(C.exchangeUi.note)}${cite}</p>
     <ol class="exchange__lines">${lines
       .map((l) => `<li><span class="exchange__who">${esc(l.who)}</span><span class="exchange__text">“${esc(l.text)}”</span></li>`)
       .join('')}</ol>
   </div>`;
};

const scene = (key, side, inn, body, extra = '') =>
  `<section class="scene scene--${side} ${extra}" id="${key}" data-key="${key}" data-inning="${inn}"><div class="scene__inner">${body}</div></section>`;

function hero() {
  return scene(
    'hero',
    'center',
    0,
    `<h1 class="hero__title" aria-label="${esc(C.project.play)}">${esc(C.project.play)}</h1>
     <p class="hero__sub">${esc(C.project.title)}</p>
     <p class="hero__topic">${esc(C.project.topic)} in ${esc(C.project.author)}’s play</p>
     <p class="hero__by">${C.project.members.map(esc).join(', ')}<br>${esc(C.project.course)}</p>
     <p class="hero__cue"><span class="hero__cue-line" aria-hidden="true"></span>${esc(C.hero.cue)}</p>`,
    'scene--hero'
  );
}

function question() {
  const q = C.question;
  return scene(
    'question',
    'left',
    1,
    `${inning(1)}
     <p class="k r">${esc(q.topicLabel)}</p>
     <h2 class="h">${esc(q.heading)}</h2>
     <p class="k r">${esc(q.centralLabel)}</p>
     <p class="lede r">${esc(q.central)}</p>
     <p class="k r">${esc(q.whyLabel)}</p>
     ${paras(q.why)}`
  );
}

function concepts() {
  const c = C.concepts;
  return scene(
    'concepts',
    'center',
    1,
    `<h2 class="h h--sm">${esc(c.heading)}</h2>
     <div class="grid" role="table" aria-label="${esc(c.heading)}">
       <div class="grid__row grid__row--head r" role="row">${c.head.map((h) => `<span role="columnheader">${esc(h)}</span>`).join('')}</div>
       ${c.rows
         .map(
           (r) =>
             `<div class="grid__row r" role="row">${r
               .map((cell, i) => `<span role="${i ? 'cell' : 'rowheader'}" data-label="${esc(c.head[i])}">${esc(cell)}</span>`)
               .join('')}</div>`
         )
         .join('')}
     </div>`,
    'scene--full'
  );
}

function thesis() {
  const t = C.thesis;
  return scene('thesis', 'right', 1, `<p class="k r">${esc(t.label)}</p><p class="thesis r">${esc(t.text)}</p>`);
}

function evidence() {
  return C.evidence
    .map((e, i) =>
      scene(
        e.id,
        i % 2 ? 'right' : 'left',
        2,
        `${i === 0 ? inning(2) : ''}
         <p class="call r"><span class="call__name">${esc(e.call)}</span><span class="call__where">${esc(e.where)}</span></p>
         <h2 class="h h--sm">${esc(e.heading)}</h2>
         ${line(e.id)}
         <p class="r">${esc(e.happens)}</p>
         <p class="k r">Commentary</p><p class="r">${esc(e.matters)}</p>`
      )
    )
    .join('');
}

function characters() {
  return C.characters
    .map((c, i) =>
      scene(
        c.id,
        i % 2 ? 'left' : 'right',
        3,
        `${i === 0 ? inning(3) : ''}
         <h2 class="h">${esc(c.name)}</h2>
         ${rows(c.rows)}`
      )
    )
    .join('');
}

function complexity() {
  const c = C.complexity;
  return scene(
    c.id,
    'right',
    4,
    `${inning(4)}
     <h2 class="h">${esc(c.name)}</h2>
     <p class="role r">${esc(c.role)}</p>
     ${rows(c.qa.map((x) => ({ k: x.q, v: x.a })))}`
  );
}

function craft() {
  return C.craft
    .map((c, i) =>
      scene(
        c.id,
        i % 2 ? 'left' : 'right',
        5,
        `${i === 0 ? inning(5) : ''}
         <p class="call r"><span class="call__name">${esc(c.call)}</span></p>
         <h2 class="h h--sm">${esc(c.choice)}</h2>
         ${rows(c.rows)}`
      )
    )
    .join('');
}

function fence() {
  const f = C.fence;
  const sideScene = (s, i) =>
    scene(
      `fence-${s.id}`,
      i ? 'right' : 'left',
      6,
      `${i === 0 ? inning(6) : ''}
       <p class="call r"><span class="call__name">${esc(s.call)}</span></p>
       <h2 class="h">${esc(s.name)}</h2>
       <p class="lede r">${esc(s.claim)}</p>
       <p class="k r">${esc(f.evidenceLabel)}</p>
       <p class="r">${esc(s.evidence)}</p>
       ${line(`fence-${s.id}`)}`
    );
  return (
    f.sides.map(sideScene).join('') +
    scene(
      'fence-both',
      'left',
      6,
      `<h2 class="h h--sm">${esc(f.synthesisHeading)}</h2>
       ${paras(f.synthesis)}
       <div class="sides r" role="group" aria-label="Choose where to stand">
         <button class="btn" type="button" data-side="-1" aria-pressed="false">${esc(f.sides[0].button)}</button>
         <button class="btn" type="button" data-side="1" aria-pressed="false">${esc(f.sides[1].button)}</button>
       </div>
       <p class="sides__now direction r" aria-live="polite" data-default="${esc(f.line)}">(${esc(f.line)})</p>`
    )
  );
}

function frq() {
  const f = C.frq;
  const words = f.paragraph.trim().split(/\s+/).length;
  return scene(
    'frq',
    'left',
    7,
    `${inning(7)}
     <h2 class="h h--sm">${esc(f.heading)}</h2>
     <p class="k r">Prompt ${esc(f.chosen)}</p>
     <p class="r">${esc(f.prompt)}</p>
     <p class="k r">Our paragraph <span class="count">${words} words</span></p>
     <p class="essay r">${esc(f.paragraph)}</p>`,
    'scene--wide'
  );
}

function reflection() {
  const r = C.reflection;
  return scene(
    'reflection',
    'center',
    8,
    `${inning(8)}
     <h2 class="h">${esc(r.heading)}</h2>
     <div class="cards">${r.responses
       .map(
         (m) =>
           `<article class="card r"><h3 class="card__name">${esc(m.name)}</h3>${r.questions
             .map((q, i) => `<div class="card__q"><p class="k">${esc(q.k)}</p><p class="card__a">${esc(m.answers[i] || '')}</p></div>`)
             .join('')}</article>`
       )
       .join('')}</div>`,
    'scene--full'
  );
}

function finale() {
  const f = C.finale;
  const n = C.lastInning.n;
  return scene(
    'finale',
    'left',
    n,
    `<p class="inning r"><span class="inning__n inning__n--x" aria-hidden="true">X</span><span class="inning__name">${esc(C.lastInning.name)}</span></p>
     <button class="hold r" type="button" data-done="${esc(f.holdDone)}"><span class="hold__fill" aria-hidden="true"></span><span class="hold__label">${esc(f.hold)}</span></button>`,
    'scene--finale'
  );
}

function credits() {
  const c = C.credits;
  return scene(
    'credits',
    'left',
    C.lastInning.n,
    `<h2 class="h h--sm">${esc(c.heading)}</h2>
     <p class="k r">${esc(c.company)}</p>
     <p class="r">${C.project.members.map(esc).join(', ')}. ${esc(C.project.course)}.</p>
     ${paras(c.notes)}
     <p class="k r">Work cited</p>
     <ul class="works">${c.works.map((w) => `<li class="r">${esc(w.text)}</li>`).join('')}</ul>
     <div class="exits r">
       <button class="btn" type="button" data-action="walk">${esc(C.finale.walk)}</button>
       <button class="btn btn--quiet" type="button" data-action="restart">${esc(C.finale.restart)}</button>
     </div>`,
    'scene--credits'
  );
}

export function render(root) {
  root.innerHTML = [hero(), question(), concepts(), thesis(), evidence(), characters(), complexity(), craft(), fence(), frq(), reflection(), finale(), credits()].join('');
}

export function renderProgram(root) {
  const all = [...C.innings, C.lastInning];
  root.innerHTML = `<ol class="program__list">${all
    .map(
      (i) =>
        `<li><button type="button" data-inning="${i.n}"><span class="program__n">${i.n > C.innings.length ? 'X' : i.n}</span><span class="program__name">${esc(i.name)}</span></button></li>`
    )
    .join('')}</ol>`;
}
