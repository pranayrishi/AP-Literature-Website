import * as C from './content.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const dir = (s) => `<p class="direction r">(${esc(s)})</p>`;
const paras = (list, cls = 'r') => list.map((p) => `<p class="${cls}">${esc(p)}</p>`).join('');
const inning = (n) => {
  const i = C.innings.find((x) => x.n === n);
  return `<p class="inning r"><span class="inning__n" aria-hidden="true">${n}</span><span class="inning__name"><span class="vh">Inning ${n}: </span>${esc(i.name)}</span></p>`;
};
const rows = (list) =>
  `<dl class="rows">${list.map((r) => `<div class="row r"><dt>${esc(r.k)}</dt><dd>${esc(r.v)}</dd></div>`).join('')}</dl>`;

const say = (who, name) =>
  `<figure class="say r">
     <button class="say__btn" type="button" data-say="${who}" aria-label="Hear ${esc(name)}’s line"><span class="say__icon" aria-hidden="true"></span></button>
     <blockquote class="say__text">${esc(C.voice.lines[who])}</blockquote>
     <figcaption class="say__by">${esc(name.split(' ')[0])}, ${esc(C.voice.caption)}</figcaption>
   </figure>`;

const scene = (key, side, inn, body, extra = '') =>
  `<section class="scene scene--${side} ${extra}" id="${key}" data-key="${key}" data-inning="${inn}"><div class="scene__inner">${body}</div></section>`;

function hero() {
  return scene(
    'hero',
    'center',
    0,
    `<p class="hero__direction">(${esc(C.hero.direction)})</p>
     <h1 class="hero__title" aria-label="${esc(C.project.play)}">${esc(C.project.play)}</h1>
     <p class="hero__sub">${esc(C.project.title)}</p>
     <p class="hero__topic">${esc(C.project.topic)} in ${esc(C.project.author)}’s play</p>
     <p class="hero__by">${C.project.members.map(esc).join(', ')}<br>${esc(C.project.course)}, ${esc(C.project.classPeriod)}</p>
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
    `${inning(1)}${dir(q.direction)}
     <h2 class="h">${esc(q.heading)}</h2>
     <p class="k r">Our assigned question</p>
     <p class="lede r">${esc(q.assigned)}</p>
     <p class="k r">Why it matters to the play</p>
     ${paras(q.why)}`
  );
}

function thesis() {
  const t = C.thesis;
  return scene(
    'thesis',
    'right',
    1,
    `${dir(t.direction)}
     <p class="k r">${esc(t.label)}</p>
     <p class="thesis r">${esc(t.text)}</p>
     <p class="thesis thesis--turn r">${esc(t.turn)}</p>`
  );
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
         ${dir(e.direction)}
         <h2 class="h h--sm">${esc(e.heading)}</h2>
         <div class="exchange r">
           <button class="btn exchange__btn" type="button" data-exchange="${e.id}">${esc(C.exchangeUi.play)}</button>
           <p class="exchange__note">${esc(C.exchangeUi.note)}</p>
           <ol class="exchange__lines">${C.exchanges[e.id]
             .map(([who, text]) => `<li><span class="exchange__who">${esc(who)}</span><span class="exchange__text">${esc(text)}</span></li>`)
             .join('')}</ol>
         </div>
         <p class="k r">What happens</p><p class="r">${esc(e.happens)}</p>
         <p class="k r">Why it matters</p><p class="r">${esc(e.matters)}</p>`
      )
    )
    .join('');
}

function characters() {
  return C.characters
    .map((c, i) =>
      scene(
        c.id,
        i % 2 ? 'right' : 'left',
        3,
        `${i === 0 ? inning(3) : ''}${dir(c.direction)}
         <h2 class="h">${esc(c.name)}</h2>
         <p class="role r">${esc(c.role)}</p>
         <p class="lede r">${esc(c.heading)}</p>
         ${say(c.id, c.name)}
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
    `${inning(4)}${dir(c.direction)}
     <h2 class="h">${esc(c.name)}</h2>
     <p class="role r">${esc(c.role)}</p>
     <p class="lede r">${esc(c.heading)}</p>
     ${say(c.id, c.name)}
     ${rows(c.qa.map((x) => ({ k: x.q, v: x.a })))}`
  );
}

function craft() {
  return C.craft
    .map((c, i) =>
      scene(
        c.id,
        i % 2 ? 'right' : 'left',
        5,
        `${i === 0 ? inning(5) : ''}
         <p class="call r"><span class="call__name">${esc(c.choice)}</span></p>
         ${dir(c.direction)}
         <h2 class="h h--sm">${esc(c.heading)}</h2>
         ${rows([
           { k: 'The moment', v: c.moment },
           { k: 'How Wilson uses it', v: c.how },
           { k: 'What it reveals', v: c.reveals },
         ])}`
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
      `${i === 0 ? `${inning(6)}${dir(f.direction)}<p class="r">${esc(f.intro)}</p>` : ''}
       <p class="call r"><span class="call__name">${i ? 'From outside' : 'From inside'}</span><span class="call__where">${esc(s.pair)}</span></p>
       <h2 class="h h--xl">${esc(s.name)}</h2>
       <p class="lede r">${esc(s.claim)}</p>
       <p class="k r">Evidence from the play</p>
       <ul class="pins">${s.evidence
         .map((e) => `<li class="pin r"><span class="pin__who">${esc(e.who)}</span><span class="pin__where">${esc(e.where)}</span><span class="pin__text">${esc(e.text)}</span></li>`)
         .join('')}</ul>`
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
       <p class="sides__now direction r" aria-live="polite" data-default="You are standing on the fence line.">(You are standing on the fence line.)</p>`
    )
  );
}

function world() {
  const w = C.world;
  return scene(
    'world',
    'right',
    7,
    `${inning(7)}${dir(w.direction)}
     <h2 class="h">${esc(w.heading)}</h2>
     <p class="call r"><span class="call__name">${esc(w.then.label)}</span></p>
     <p class="lede r">${esc(w.then.heading)}</p>
     ${paras(w.then.body)}
     <p class="call r"><span class="call__name">${esc(w.now.label)}</span></p>
     <p class="lede r">${esc(w.now.heading)}</p>
     <ul class="facts">${w.now.facts
       .map(
         (x) =>
           `<li class="fact r"><span class="fact__stat">${esc(x.stat)}</span><span class="fact__text">${esc(x.text)} <a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.source)}</a></span></li>`
       )
       .join('')}</ul>
     ${paras(w.now.body)}
     <p class="support r">${esc(w.now.support)}</p>`,
    'scene--wide'
  );
}

function frq() {
  const f = C.frq;
  const words = f.paragraph.trim().split(/\s+/).length;
  return scene(
    'frq',
    'left',
    8,
    `${inning(8)}${dir(f.direction)}
     <h2 class="h h--sm">${esc(f.heading)}</h2>
     <ol class="prompts r">${f.prompts
       .map(
         (p) =>
           `<li class="prompt${p.id === f.chosen ? ' is-chosen' : ''}"><span class="prompt__id">${p.id}</span><span class="prompt__name">${esc(p.name)}</span><span class="prompt__gist">${esc(p.gist)}</span>${
             p.id === f.chosen ? '<span class="prompt__flag">Our choice</span>' : ''
           }</li>`
       )
       .join('')}</ol>
     <p class="k r">Why Prompt ${esc(f.chosen)}</p>
     <p class="r">${esc(f.why)}</p>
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
    9,
    `${inning(9)}${dir(r.direction)}
     <h2 class="h">${esc(r.heading)}</h2>
     <p class="r">${esc(r.note)}</p>
     <div class="cards">${r.responses
       .map(
         (m) =>
           `<article class="card r"><h3 class="card__name">${esc(m.name)}</h3>${r.questions
             .map(
               (q, i) =>
                 `<div class="card__q"><p class="k">${esc(q.k)}</p><p class="card__prompt">${esc(q.q)}</p>${
                   m.answers[i] && m.answers[i].trim()
                     ? `<p class="card__a">${esc(m.answers[i])}</p>`
                     : `<p class="card__a card__a--pending">${esc(r.pending)}</p>`
                 }</div>`
             )
             .join('')}</article>`
       )
       .join('')}</div>`,
    'scene--full'
  );
}

function finale() {
  const f = C.finale;
  return scene(
    'finale',
    'left',
    10,
    `<p class="inning r"><span class="inning__n inning__n--x" aria-hidden="true">X</span><span class="inning__name">Extra innings</span></p>
     ${dir(f.direction)}
     <h2 class="h">${esc(f.heading)}</h2>
     ${paras(f.body)}
     <button class="hold r" type="button" data-done="${esc(f.holdDone)}"><span class="hold__fill" aria-hidden="true"></span><span class="hold__label">${esc(f.hold)}</span></button>
     <p class="closing">${esc(f.closing)}</p>`,
    'scene--finale'
  );
}

function credits() {
  const c = C.credits;
  return scene(
    'credits',
    'left',
    10,
    `<h2 class="h h--sm">${esc(c.heading)}</h2>
     <p class="r">${esc(c.made)}</p>
     <p class="r">${esc(c.voices)}</p>
     <p class="r">${esc(c.assets)}</p>
     <p class="k r">Company</p>
     <p class="r">${C.project.members.map(esc).join(', ')}. ${esc(C.project.course)}, ${esc(C.project.classPeriod)}.</p>
     <p class="k r">Works cited</p>
     <ul class="works">${c.works
       .map((w) => `<li class="r">${w.url ? `<a href="${esc(w.url)}" target="_blank" rel="noopener">${esc(w.text)}</a>` : esc(w.text)}</li>`)
       .join('')}</ul>
     <div class="exits r">
       <button class="btn" type="button" data-action="walk">${esc(C.finale.walk)}</button>
       <button class="btn btn--quiet" type="button" data-action="restart">${esc(C.finale.restart)}</button>
     </div>`,
    'scene--credits'
  );
}

export function render(root) {
  root.innerHTML = [hero(), question(), thesis(), evidence(), characters(), complexity(), craft(), fence(), world(), frq(), reflection(), finale(), credits()].join('');
}

export function renderProgram(root) {
  root.innerHTML = `<ol class="program__list">${C.innings
    .map((i) => `<li><button type="button" data-inning="${i.n}"><span class="program__n">${i.n}</span><span class="program__name">${esc(i.name)}</span></button></li>`)
    .join('')}<li><button type="button" data-inning="10"><span class="program__n">X</span><span class="program__name">Extra innings</span></button></li></ol>`;
}
